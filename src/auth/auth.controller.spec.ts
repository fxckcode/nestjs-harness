import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { User, UserRole } from '../users/entities/user.entity';

describe('AuthController', () => {
  let controller: AuthController;

  const mockUser: User = {
    id: 'uuid-1',
    email: 'test@example.com',
    password: 'hashed',
    name: 'Test User',
    isActive: true,
    role: UserRole.USER,
    tokenVersion: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockAuthService = {
    register: jest.fn(),
    login: jest.fn(),
    refresh: jest.fn(),
    logout: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should return 201 with tokens', async () => {
      const dto: RegisterDto = {
        email: 'test@example.com',
        password: 'secure123',
        name: 'Test User',
      };

      const expected = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: 'uuid-1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'user',
        },
      };

      mockAuthService.register.mockResolvedValue(expected);

      const result = await controller.register(dto);

      expect(result).toEqual(expected);
      expect(mockAuthService.register).toHaveBeenCalledWith(dto);
    });
  });

  describe('login', () => {
    it('should return 200 with tokens', async () => {
      const dto: LoginDto = {
        email: 'test@example.com',
        password: 'secure123',
      };

      const expected = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: 'uuid-1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'user',
        },
      };

      mockAuthService.login.mockResolvedValue(expected);

      const result = await controller.login(dto);

      expect(result).toEqual(expected);
      expect(mockAuthService.login).toHaveBeenCalledWith(dto);
    });
  });

  describe('refresh', () => {
    it('should return 200 with new tokens', async () => {
      const dto: RefreshDto = { refreshToken: 'old-refresh-token' };

      const expected = {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      };

      mockAuthService.refresh.mockResolvedValue(expected);

      const result = await controller.refresh(dto);

      expect(result).toEqual(expected);
      expect(mockAuthService.refresh).toHaveBeenCalledWith('old-refresh-token');
    });
  });

  describe('logout', () => {
    it('should return 204 and invalidate session', async () => {
      mockAuthService.logout.mockResolvedValue(undefined);

      const result = await controller.logout(mockUser);

      expect(result).toBeUndefined();
      expect(mockAuthService.logout).toHaveBeenCalledWith('uuid-1');
    });
  });

  describe('getProfile', () => {
    it('should return the authenticated user', () => {
      const result = controller.getProfile(mockUser);

      expect(result).toEqual(mockUser);
    });
  });
});
