import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { User, UserRole } from '../users/entities/user.entity';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;

  const mockUser: User = {
    id: 'uuid-1',
    email: 'test@example.com',
    password: 'hashed-password',
    name: 'Test User',
    isActive: true,
    role: UserRole.USER,
    tokenVersion: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUsersService = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    incrementTokenVersion: jest.fn(),
  };

  const mockJwtService = {
    signAsync: jest.fn(),
    verifyAsync: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should create user and return tokens', async () => {
      const dto = {
        email: 'new@example.com',
        password: 'plain-password',
        name: 'New User',
      };

      mockUsersService.create.mockResolvedValue(mockUser);
      mockJwtService.signAsync
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await service.register(dto);

      expect(result).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: 'uuid-1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'user',
        },
      });
      expect(mockUsersService.create).toHaveBeenCalledWith(dto);
      expect(mockJwtService.signAsync).toHaveBeenCalledTimes(2);
    });

    it('should return generic message when email already exists', async () => {
      const dto = {
        email: 'existing@example.com',
        password: 'PlainPass1!',
        name: 'Existing User',
      };

      mockUsersService.create.mockRejectedValue(
        new ConflictException('Email already exists'),
      );

      const result = await service.register(dto);

      expect(result).toEqual({ message: 'Registration successful' });
    });
  });

  describe('login', () => {
    it('should return tokens when credentials are valid', async () => {
      const dto = { email: 'test@example.com', password: 'plain-password' };

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockJwtService.signAsync
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await service.login(dto);

      expect(result).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: 'uuid-1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'user',
        },
      });
      expect(bcrypt.compare).toHaveBeenCalledWith(
        'plain-password',
        'hashed-password',
      );
    });

    it('should throw when user not found', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);

      await expect(
        service.login({ email: 'unknown@test.com', password: 'pwd' }),
      ).rejects.toThrow('Invalid credentials');
    });

    it('should throw when password is invalid', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.login({ email: 'test@example.com', password: 'wrong' }),
      ).rejects.toThrow('Invalid credentials');
    });

    it('should throw when user is inactive', async () => {
      mockUsersService.findByEmail.mockResolvedValue({
        ...mockUser,
        isActive: false,
      });

      await expect(
        service.login({
          email: 'test@example.com',
          password: 'plain-password',
        }),
      ).rejects.toThrow('Account is inactive');
    });
  });

  describe('refresh', () => {
    it('should return new tokens and increment version when valid', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'uuid-1',
        email: 'test@example.com',
        type: 'refresh',
        tokenVersion: 0,
      });
      mockUsersService.findById.mockResolvedValue(mockUser);
      mockUsersService.incrementTokenVersion.mockResolvedValue(undefined);
      mockJwtService.signAsync
        .mockResolvedValueOnce('new-access-token')
        .mockResolvedValueOnce('new-refresh-token');

      const result = await service.refresh('valid-refresh-token');

      expect(result).toEqual({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        user: {
          id: 'uuid-1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'user',
        },
      });
      expect(mockUsersService.incrementTokenVersion).toHaveBeenCalledWith(
        'uuid-1',
      );
    });

    it('should throw when refresh token is invalid', async () => {
      mockJwtService.verifyAsync.mockRejectedValue(new Error('invalid token'));

      await expect(service.refresh('invalid-token')).rejects.toThrow(
        'Invalid refresh token',
      );
    });

    it('should throw when user not found', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'nonexistent-uuid',
        email: 'test@example.com',
        type: 'refresh',
        tokenVersion: 0,
      });
      mockUsersService.findById.mockResolvedValue(null);

      await expect(service.refresh('valid-token')).rejects.toThrow(
        'Invalid refresh token',
      );
    });

    it('should throw when token is not a refresh token', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'uuid-1',
        email: 'test@example.com',
        type: 'access',
        tokenVersion: 0,
      });
      mockUsersService.findById.mockResolvedValue(mockUser);

      await expect(service.refresh('access-token')).rejects.toThrow(
        'Invalid refresh token',
      );
    });

    it('should throw when tokenVersion does not match', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'uuid-1',
        email: 'test@example.com',
        type: 'refresh',
        tokenVersion: 1,
      });
      mockUsersService.findById.mockResolvedValue(mockUser);

      await expect(service.refresh('stale-refresh-token')).rejects.toThrow(
        'Invalid refresh token',
      );
      expect(mockUsersService.incrementTokenVersion).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should increment tokenVersion for the user', async () => {
      mockUsersService.incrementTokenVersion.mockResolvedValue(undefined);

      await service.logout('uuid-1');

      expect(mockUsersService.incrementTokenVersion).toHaveBeenCalledWith(
        'uuid-1',
      );
    });
  });
});
