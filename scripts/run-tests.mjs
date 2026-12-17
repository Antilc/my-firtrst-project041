import { runExpenseLogicTests } from '../src/features/expenses/expenseLogic.test.ts'
import { runExpenseStorageTests } from '../src/features/expenses/expenseStorage.test.ts'

runExpenseLogicTests()
runExpenseStorageTests()
console.log('expenseLogic + expenseStorage tests OK')
