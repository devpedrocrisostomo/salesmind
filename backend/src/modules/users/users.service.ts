import { prisma } from '../../shared/database/prisma';
import { NotFoundError, ForbiddenError, ConflictError, AppError } from '../../utils/errors';
import bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';

export class UsersService {
  private getFilter(user: { role: UserRole; companyId: string | null }) {
    return user.role === UserRole.ADMIN ? {} : { companyId: user.companyId! };
  }

  private excludePassword<T extends { password?: string }>(user: T): Omit<T, 'password'> {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async findAll(user: { role: UserRole; companyId: string | null }) {
    const where = this.getFilter(user);
    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
    return users.map((u) => this.excludePassword(u));
  }

  async findById(id: string, user: { role: UserRole; companyId: string | null }) {
    const dbUser = await prisma.user.findUnique({
      where: { id },
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!dbUser) {
      throw new NotFoundError('Usuário não encontrado');
    }

    if (user.role !== UserRole.ADMIN && user.companyId !== dbUser.companyId) {
      throw new ForbiddenError();
    }

    return this.excludePassword(dbUser);
  }

  async create(
    data: {
      name: string;
      email: string;
      password?: string;
      role?: UserRole;
      companyId?: string | null;
      isActive?: boolean;
    },
    currentUser: { id: string; role: UserRole; companyId: string | null },
  ) {
    // If not ADMIN, force companyId to be the currentUser's companyId
    const companyId = currentUser.role === UserRole.ADMIN ? data.companyId : currentUser.companyId;

    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      throw new ConflictError('E-mail já cadastrado');
    }

    const password = data.password || 'Mudar@123456';
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: currentUser.role === UserRole.ADMIN ? (data.role || UserRole.OPERATOR) : UserRole.OPERATOR,
        companyId: companyId || null,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entity: 'User',
        entityId: user.id,
        userId: currentUser.id,
        companyId: user.companyId,
        metadata: { email: user.email, role: user.role },
      },
    });

    return this.excludePassword(user);
  }

  async update(
    id: string,
    data: {
      name?: string;
      email?: string;
      password?: string;
      role?: UserRole;
      companyId?: string | null;
      isActive?: boolean;
      avatar?: string | null;
    },
    currentUser: { id: string; role: UserRole; companyId: string | null },
  ) {
    const existingUser = await this.findById(id, currentUser);

    const updateData: any = { ...data };

    if (data.email && data.email !== existingUser.email) {
      const emailInUse = await prisma.user.findUnique({ where: { email: data.email } });
      if (emailInUse) {
        throw new ConflictError('E-mail já cadastrado');
      }
    }

    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 12);
    }

    // Role and company ID can only be modified by ADMIN
    if (currentUser.role !== UserRole.ADMIN) {
      delete updateData.role;
      delete updateData.companyId;
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    await prisma.auditLog.create({
      data: {
        action: 'UPDATE',
        entity: 'User',
        entityId: id,
        userId: currentUser.id,
        companyId: updatedUser.companyId,
        metadata: { updatedFields: Object.keys(data) },
      },
    });

    return this.excludePassword(updatedUser);
  }

  async delete(id: string, currentUser: { id: string; role: UserRole; companyId: string | null }) {
    const userToDelete = await this.findById(id, currentUser);

    if (currentUser.id === id) {
      throw new AppError('Você não pode excluir seu próprio usuário', 400);
    }

    const deletedUser = await prisma.user.delete({
      where: { id },
    });

    await prisma.auditLog.create({
      data: {
        action: 'DELETE',
        entity: 'User',
        entityId: id,
        userId: currentUser.id,
        companyId: deletedUser.companyId,
        metadata: { email: deletedUser.email },
      },
    });

    return this.excludePassword(deletedUser);
  }
}

export const usersService = new UsersService();
