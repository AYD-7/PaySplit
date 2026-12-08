import { Injectable } from '@nestjs/common';
import { KycStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class KycService {
  constructor(private readonly prisma:PrismaService){}
  async status(userId:string){
    const latest=await this.prisma.kYCVerification.findFirst({where:{userId},orderBy:{updatedAt:'desc'},select:{id:true,provider:true,status:true,startedAt:true,completedAt:true,updatedAt:true}});
    return latest??{id:null,provider:null,status:KycStatus.NOT_STARTED,startedAt:null,completedAt:null,updatedAt:null};
  }
}
