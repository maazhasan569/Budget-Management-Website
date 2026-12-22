import ApiError from "../utils/ApiError.js"
import { Expense } from "../models/budget/expense.models.js"
import { Users } from "../models/users.models.js"
import { paginate } from "../utils/pagination.js"
import pushToHistory from "../utils/pushToHistory.js"
export class ExpenseTracker {
    constructor(budget, userId) {
        if (!budget || budget <= 0) {
            throw new ApiError(400, `Invalid budget :${budget}`)
        }
        if (!userId) {
            throw new ApiError(400, "No user Id")
        }
        this.remaingingBudget = budget,
            this.userId = userId

    }
    async addExpense(name, amount, category = "General") {

        if (!amount || amount <= 0) {
            throw new ApiError(400, "Invalid expense amount")
        }
        if (amount > this.remaingingBudget) {
            throw new ApiError(400, "Expense amount exceeds budget")
        }


        try {
            const createExpense = await Expense.create({
                userId: this.userId,
                amount,
                category,
                name,
            })
            return createExpense;
        } catch (error) {
            throw new ApiError(500, error.message)
        }

    }
    async editExpense(expenseId, name, category, amount) {
        if (!amount || amount <= 0) {
            throw new ApiError(400, "Invalid budget")
        }

        if (amount > this.remaingingBudget) {
            throw new ApiError(400, "Expense amount exceeds budget")
        }
        try {
            const updateUserExpense = await Expense.findOneAndUpdate(
                { _id: expenseId, userId: this.userId },
                {
                    amount,
                    category,
                    name
                },
                { new: true }
            )

            return updateUserExpense;

        } catch (error) {
            throw new ApiError(500, error.message)
        }

    }

    async getAndSaveRemainingBudget(expenseId) {
        try {
            const expense = await Expense.findOne({ _id: expenseId, userId: this.userId })

            const user = await Users.findByIdAndUpdate(
                this.userId,
                {
                    remainingBudget: this.remaingingBudget - expense.amount
                },
                { new: true }
            )
            return { updatedBudget: user.budget }
        } catch (error) {
            throw new ApiError(500, error.message)
        }

    }

    async delExpense(expenseId, ans) {
        try {


            const userAns =
                ["I added it by mistake",
                    "I paid, but got a refund",
                    "I paid and didn't get a refund"]

            const expense = await Expense.findOne({ _id: expenseId, userId: this.userId })
            if (!expense) {
                throw new ApiError(404, "Expense not found");
            }

            if (!userAns.includes(ans)) {
                throw new ApiError(400, "Invalid expense deletion ans")
            }

            await Expense.findOneAndUpdate(
                { _id: expenseId, userId: this.userId },
                {
                    deletionReason: ans
                },
                { new: true }
            )
            let newBudget;
            if (ans === userAns[0] || ans === userAns[1]) {
                newBudget = await Users.findByIdAndUpdate(this.userId, {
                    $inc: { remainingBudget: expense.amount }
                },
                    { new: true });

                await pushToHistory(Expense, this.userId, expense._id, "expenses")

            } else {
                await pushToHistory(Expense, this.userId, expense._id, "expenses")
            }



            return { newBudget, userAns: ans }
        } catch (err) {
            throw new ApiError(500, err.message)
        }
    }


    // async updateBudgetAndIncome() {

    //     try {
    //         const taskKey = String(this.userId);
    //         const user = await Users.findOne({ _id: this.userId });
    //         const old = existingTask.get(taskKey);
    //         if (old) {
    //             old.stop();
    //             existingTask.delete(taskKey);
    //         }


    //         if (user && (!user.autoApplyMonthly && !user.payDate)) return null;
    //         const day = Math.min(new Date(user.payDate).getDate(), 28);

    //         const task = cron.schedule(`0 0 ${day} * *  `, async () => {

    //             const user = await Users.findOne({ _id: this.userId });
    //             if (!user || !user.autoApplyMonthly) {
    //                 task.stop()
    //                 existingTask.delete(taskKey)
    //                 return;
    //             }

    //             const currentDate = new Date();
    //             const lastPay = user.lastAppliedAt;

    //             if (!lastPay && currentDate.getDate() >= user.payDate.getDate()) { // incase it is the user first auto payment
    //                 user.remainingBudget += user.budget
    //                 user.netIncome += (user.income - user.budget)
    //                 user.lastAppliedAt = new Date()
    //                 const updatedUser = await user.save()
    //                 return {
    //                     income: updatedUser.netIncome,
    //                     netBudget: updatedUser.remainingBudget

    //                 }
    //             }

    //             if (
    //                 lastPay &&
    //                 lastPay.getMonth() === currentDate.getMonth() 
    //             ) {
    //                 return null;
    //             }

    //             if(lastPay && currentDate.getDate() >= user.payDate.getDate())
    //                 user.remainingBudget += user.budget
    //                 user.netIncome += (user.income - user.budget)
    //                 user.lastAppliedAt = new Date()
    //                 const updatedUser = await user.save()
    //                 return {
    //                     income: updatedUser.netIncome,
    //                     netBudget: updatedUser.remainingBudget
    //                 }
    //         })

    //         existingTask.set(taskKey, task)
    //     } catch (err) {
    //         throw new ApiError(500, err.message)
    //     }

    // }

    async applyMonthlyBudget(userId) {
        const user = await Users.findById(userId);

        if (!user || !user.autoApplyMonthly || !user.payDate) {
            return null;
        }

        const now = new Date();
        const last = user.lastAppliedAt;

        const alreadyApplied =
            last &&
            last.getMonth() === now.getMonth() &&
            last.getFullYear() === now.getFullYear();

        if (alreadyApplied) return null;

        user.remainingBudget += user.budget;
        user.netIncome += (user.income - user.budget);
        user.lastAppliedAt = now;

        await user.save();
    }

    async scheduleMonthlyBudget(userId) {
        const taskKey = String(userId);

        const old = existingTask.get(taskKey);

        if (old) {
            old.stop();
            existingTask.delete(taskKey);
        }

        const user = await Users.findById(userId);

        if (!user || !user.autoApplyMonthly || !user.payDate) {
            return null;
        }

        const day = Math.min(user.payDate.getDate(), 28);

        const task = cron.schedule(`0 0 ${day} * *`, async () => {
            try {
                await this.applyMonthlyBudget(userId);
            } catch (err) {
                console.error("Monthly application failed:", err);
            }
        });

        existingTask.set(taskKey, task);

        return task;
    }
    async initializeMonthlyBudgets() {
        const users = await Users.find({
            autoApplyMonthly: true,
            payDate: { $ne: null }
        });

        for (const user of users) {
            try {
                await this.applyMonthlyBudget(user._id);

                await this.scheduleMonthlyBudget(user._id);
            } catch (err) {
                console.error(
                    `Failed to initialize user ${user._id}:`,
                    err
                );
            }
        }
    }
}

