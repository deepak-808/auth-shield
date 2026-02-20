import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UserRoleEnum } from '../common/enums/user-role.enum';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(createDto: CreateUserDto): Promise<UserDocument> {
    const { clientId, ...userData } = createDto;

    // Assign default role for the clientId
    const roles = [
      {
        projectId: clientId,
        role: UserRoleEnum.User,
      },
    ];

    const createdUser = new this.userModel({
      ...userData,
      roles,
    });
    return createdUser.save();
  }

  async findOneByEmail(
    email: string,
    includePassword = false,
  ): Promise<UserDocument | null> {
    const query = this.userModel.findOne({ email });
    if (includePassword) {
      query.select('+password');
    }
    return query.exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async addRoleToUser(userId: string, clientId: string, role: UserRoleEnum) {
    return this.userModel.findByIdAndUpdate(
      userId,
      { $addToSet: { roles: { projectId: clientId, role } } },
      { new: true },
    );
  }

  async setVerificationToken(userId: Types.ObjectId, token: string) {
    return this.userModel.findByIdAndUpdate(userId, {
      verificationToken: token,
      verificationTokenExpires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h
    });
  }

  async findByVerificationToken(token: string): Promise<UserDocument | null> {
    return this.userModel.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: new Date() },
    });
  }

  async markEmailAsVerified(userId: Types.ObjectId) {
    return this.userModel.findByIdAndUpdate(userId, {
      isEmailVerified: true,
      verificationToken: null,
      verificationTokenExpires: null,
    });
  }

  async setResetPasswordToken(userId: Types.ObjectId, token: string) {
    return this.userModel.findByIdAndUpdate(userId, {
      resetPasswordToken: token,
      resetPasswordTokenExpires: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1h
    });
  }

  async findByResetPasswordToken(token: string): Promise<UserDocument | null> {
    return this.userModel.findOne({
      resetPasswordToken: token,
      resetPasswordTokenExpires: { $gt: new Date() },
    });
  }

  async updatePassword(userId: Types.ObjectId, hashedPassword: string) {
    return this.userModel.findByIdAndUpdate(userId, {
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordTokenExpires: null,
    });
  }

  async updateStatus(userId: string, isActive: boolean) {
    return this.userModel.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true },
    );
  }
}
