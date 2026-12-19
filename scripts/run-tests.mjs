import { runExpenseLogicTests } from '../src/features/expenses/expenseLogic.test.ts'
import { runExpenseStorageTests } from '../src/features/expenses/expenseStorage.test.ts'
import { runBackupTests } from '../src/features/expenses/backup.test.ts'
import { runRecurringTests } from '../src/features/expenses/recurring.test.ts'
import { runCalendarTests } from '../src/features/expenses/calendar.test.ts'
import { runSyncTests } from '../src/features/expenses/sync.test.ts'

runExpenseLogicTests()
runExpenseStorageTests()
runBackupTests()
runRecurringTests()
runCalendarTests()
runSyncTests()
console.log('expenseLogic + storage + backup + recurring + calendar + sync tests OK')
