// admin.controller.ts
import { Controller, Get, Post, Patch, Param, Body, Request, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Role, KycStatus } from '@prisma/client';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(Role.SUPER_ADMIN, Role.ADMIN, Role.COMPLIANCE_OFFICER)
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}


  // Product catalogue management. These endpoints only create/edit draft records;
  // purchase activation is intentionally not exposed before compliance readiness.
  @Get('investment-plans')
  getInvestmentPlans() { return this.adminService.getInvestmentPlans(); }

  @Post('investment-plans')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  createInvestmentPlan(@Body() body: any) { return this.adminService.createInvestmentPlan(body); }

  @Patch('investment-plans/:id')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  updateInvestmentPlan(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateInvestmentPlan(id, body);
  }

  @Get('mining/plans')
  getMiningPlans() { return this.adminService.getMiningPlans(); }

  @Post('mining/plans')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  createMiningPlan(@Body() body: any) { return this.adminService.createMiningPlan(body); }

  @Patch('mining/plans/:id')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  updateMiningPlan(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateMiningPlan(id, body);
  }

  @Get('mining/providers')
  getMiningProviders() { return this.adminService.getMiningProviders(); }

  @Post('mining/providers')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  createMiningProvider(@Body() body: any) { return this.adminService.createMiningProvider(body); }

  @Patch('mining/providers/:id')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  updateMiningProvider(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateMiningProvider(id, body);
  }

  @Get('mining/devices')
  getMiningDevices() { return this.adminService.getMiningDevices(); }

  @Post('mining/devices')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  createMiningDevice(@Body() body: any) { return this.adminService.createMiningDevice(body); }

  @Patch('mining/devices/:id')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  updateMiningDevice(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateMiningDevice(id, body);
  }

  @Get('users')
  getUsers(@Query() query: { page?: number; limit?: number; search?: string }) {
    return this.adminService.getUsers(query);
  }

  @Patch('users/:id/role')
  updateRole(@Param('id') id: string, @Body('role') role: Role) {
    return this.adminService.updateUserRole(id, role);
  }

  @Patch('users/:id/kyc')
  updateKyc(@Param('id') id: string, @Body() body: { status: KycStatus; reviewNote?: string }) {
    return this.adminService.updateKyc(id, body.status, body.reviewNote);
  }

  @Patch('users/:id/status')
  toggleStatus(@Param('id') id: string, @Body('isActive') isActive: boolean) {
    return this.adminService.toggleUserStatus(id, isActive);
  }

  @Get('transactions')
  getTransactions(@Query() query: { page?: number; limit?: number }) {
    return this.adminService.getAllTransactions(query);
  }

  @Patch('transactions/:id/approve')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  approveTransaction(
    @Param('id') id: string,
    @Request() req,
    @Body() body: { transactionHash: string; verificationNote: string },
  ) {
    return this.adminService.approveTransaction(id, req.user.id, body);
  }

  @Get('kyc/documents')
  getKycDocuments() {
    return this.adminService.getPendingKycDocuments();
  }

  @Get('platform/stats')
  getPlatformStats() {
    return this.adminService.getPlatformStats();
  }
}
