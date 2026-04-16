import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // CORS সক্রিয় করুন - এই লাইনটি যোগ করুন
  app.enableCors({
    origin: '*', // সব অরিজিন থেকে অনুমতি দিন (ডেভেলপমেন্টের জন্য)
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
  });
  
  await app.listen(3000);
  console.log('🚀 অ্যাপ চলছে: http://localhost:3000');
}
bootstrap();