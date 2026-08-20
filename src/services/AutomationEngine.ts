import { PrismaClient } from '@prisma/client';
import { IntegrationService, GCPIntegration, AzureIntegration } from './Integrations';
import { NotificationService } from './NotificationService';

const prisma = new PrismaClient();

export class AutomationEngine {
  static async runChecks() {
    console.log('Automation Engine: Running compliance checks...');
    
    // 1. Fetch active controls
    const controls = await prisma.control.findMany({
      where: { frequency: 'Continuous' }
    });

    for (const control of controls) {
      // 2. Execute automated integration check (simulated)
      let result;
      if (control.code.includes('ISO-A.5.1')) {
        const gcp = IntegrationService.get('gcp') as GCPIntegration;
        result = await gcp.checkMFAEnforcement();
      } else if (control.code.includes('ISO-A.12.3')) {
        const azure = IntegrationService.get('azure') as AzureIntegration;
        result = await azure.verifyBackupStatus();
      }

      if (result) {
        console.log(`Control ${control.code}: ${result.message}`);
        
        // 3. Create Evidence if check passed/failed
        // (In a real app, we'd find the latest task for this control)
        const task = await prisma.task.findFirst({
          where: { controlId: control.id, status: 'Pending' }
        });

        if (task) {
          await prisma.evidence.create({
            data: {
              title: `Automated Check: ${control.title}`,
              type: 'Automated',
              status: result.success ? 'Valid' : 'Invalid',
              taskId: task.id,
              userId: 'system-bot' // Placeholder
            }
          });

          if (!result.success) {
            await NotificationService.notify({
              title: `Control Failure: ${control.code}`,
              message: `Automated check failed for ${control.title}. ${result.message}`,
              status: 'error'
            });
          }
        }
      }
    }
  }

  static start() {
    // Simulate a cron job every 5 minutes (in this demo, we'll just log)
    setInterval(() => {
      this.runChecks().catch(console.error);
    }, 5 * 60 * 1000);
    
    console.log('Automation Engine: Scheduler started (5m interval)');
  }
}
