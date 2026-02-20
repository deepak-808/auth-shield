import { Model } from 'mongoose';
import { IUserRepository } from '../../core/interfaces/user-repository.interface';
import { User, UserDocument } from '../../users/schemas/user.schema';

export class MongooseUserRepository implements IUserRepository {
  constructor(private readonly userModel: Model<UserDocument>) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).lean().exec();
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.userModel.findById(id).lean().exec();
    return user ? (user as User) : null;
  }

  async create(userData: Partial<User>): Promise<User> {
    const createdUser = new this.userModel(userData);
    return createdUser.save();
  }

  async update(id: string, data: Partial<User>): Promise<User | null> {
    return this.userModel
      .findByIdAndUpdate(id, data, { new: true })
      .lean()
      .exec();
  }

  async findByVerificationToken(token: string): Promise<User | null> {
    return this.userModel.findOne({ verificationToken: token }).lean().exec();
  }

  async findByResetPasswordToken(token: string): Promise<User | null> {
    return this.userModel.findOne({ resetPasswordToken: token }).lean().exec();
  }
}
