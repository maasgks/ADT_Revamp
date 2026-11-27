# Salary calculation & payheads — UI research and decisions

_24 Nov 2026 · for the ADT prototype (Time & Pay → Payroll Management)_

## What the legacy OpenDhi screens do

- **Timesheet → Get Salary.** Under an employee's month, an "Employee calculation" box (hours, leave counts, attendance / working days / overtime inputs, Salary vs Settlement) and "Complete all actual hours OR Percentage". **Get Salary** reveals a second box, "Salary Details": basic, salary as per attendance, an Earnings table and a Deductions table with editable amounts, net salary, **Approve**. **Rollover** carries last month forward.
- **All Payheads.** A list of payheads (name, category). The row action opens a "Payhead Slab" side panel: one box per slab (From / To / Value + calc method) with edit and delete, and **Add Payhead Slab**. A slab's Calc Method is Percentage, Flat Rate or Formula; Formula picks a named rule (`attendance`, `pf_under_15000`, `basic_after_EPF`).
- **Add Employee Payhead.** Search for a person (Admin / Admin Email / Value), then assign payheads to them.

## How established payroll products split the same job

| Concern | Pattern in the market | Examples |
|---|---|---|
| Component catalogue | Each component is defined once with a calculation type: a fixed amount, a percentage of a base (usually Basic), or a formula | Zoho Payroll salary components; Tally "Pay Heads"; Frappe HR salary components |
| Per-employee structure | Each person has a salary structure that lists the components they get, grouped into earnings and deductions | greytHR Salary page; Zoho salary templates |
| Monthly run | Review attendance / LOP first (system-calculated, with an HR override), then review figures, then release payslips | Keka run payroll (LOP Summary → Adjustment → … → Release Payslips) |
| Locking | Once released, the figures are fixed; a correction is a reopen or an arrear, not a silent recalculation | Keka (arrears, LOP reversal) |

Sources: [Zoho Payroll – salary components](https://www.zoho.com/in/payroll/help/set-salary-components.html) · [Zoho salary configuration](https://www.zoho.com/in/payroll/features/salary-configuration/) · [Keka – running payroll](https://help.keka.com/hc/en-us/articles/39946563404561-Running-payroll-on-Keka) · [greytHR – employee salary structure](https://www.greythr.com/help-admin/payroll/manage-employee-salary-structure) · [Tally – creating pay heads](https://help.tallysolutions.com/docs/te9rel51/Payroll/Creating_Pay_Heads.htm) · [Frappe HR – salary component](https://docs.frappe.io/hr/salary-component)

## What we built

1. **Payheads = the rules.** This is the existing listing, now with:
   - **Formula** as a third calc method, with the three legacy formulas (explained in the form).
   - Slabs edited in the panel as cards (edit, delete, Add Payhead Slab), with bands kept gap-free.
   - A **Used By** count.
2. **Employee Payheads = the structure** (new page). Search one listing, with **Configured / Not Set Up** tiles. **+ Add** opens a form: employee, basic salary, then earning and deduction lines. Leave a line's amount empty to follow the payhead's rule (e.g. PF, PT); type one for a fixed monthly figure. Live gross, deductions and net. The panel has three tabs: Pay Structure, Salary Runs and Logs.
3. **Salary Calculation = the monthly run** (new full page). **Get Salary** on the employee's timesheet (next to the month picker), the All Timesheet row action, or Salary Runs all open it.
   - Header: the employee, a month switcher and the status.
   - A 3-step strip: Attendance → Salary Calculated → Approved & Payslip.
   - Left column: Employee Calculation. Attendance basis is *As per timesheet / All actual hours / Percentage*, the legacy pair as one choice.
   - Right column: Salary Details (earnings, deductions with overridable amounts, net in words).
   - A sticky action bar: Rollover · Get Salary / Recalculate · Submit for Approval → Approve & Generate (payslip) · Reopen.
   The All Timesheet panel's Salary tab is now a summary with a link to the page, so figures are edited in one place.

### Rules the screens enforce

- Every rule-based line is worked out from the payhead's slabs. Changing a slab or deactivating a payhead changes every salary **not yet approved**.
- **Approval freezes the figures.** A later payhead or structure change cannot rewrite a published payslip. Reopen withdraws the payslip, and the month then reads the current rules.
- The page blocks Get Salary and Submit while attendance is invalid, the percentage is outside 0–100, or the net would be negative.

## Second pass — Salary Details layout (same day)

**Problem.** Earnings and Deductions sat in two tables side by side, each with its own input column. Below ~1200px wide they couldn't both fit, so the Deductions table slid over the Earnings table and the "Amount" heading was cut off. The nine attendance/leave tiles on the left also wrapped their labels onto two lines.

**What the references do.** Payslips (including our own PDF) and payroll tools list earnings and deductions **one under the other**. They show the full-month figure ("Actual") next to this month's ("Earned"), and they state paid days and LOP days explicitly. Pro-rating is (component ÷ working days) × paid days, typically on Basic and the fixed allowances. Sources: [Tally payslip generator (LOP formula, paid/LOP days)](https://tallysolutions.com/business-tools-templates/payslip-generator/) · [Zoho Payroll – employee salary details](https://www.zoho.com/en-ae/payroll/help/employee/salary-details.html) · [Zoho Payroll – pay runs (LOP per employee)](https://www.zoho.com/in/payroll/help/pay-runs.html)

**Changes.**
- **Summary strip:** Paid Days · LOP Days (amber when above 0) · Gross Earned · Deductions. Net Pay sits in the dark bar under the ledger and in the sticky action bar, so it is always in view.
- **One ledger:** Component · Full Month · This Month, with an Earnings section, then a Deductions section, each with a subtotal. The line under each name says how the figure was produced: the payhead rule, "Fixed amount", "Pro-rated 29 of 30 days", or the overtime days. Three columns fit any width; under 560px, Full Month drops out.
- **Employee Calculation:** the nine tiles became three labelled lists (Hours, Leave · this month, Leave · this year), one line per figure. Unpaid leave is highlighted when above 0, because it is the leave figure that cuts pay.
- **Employee Payheads:** the structure panel uses the same ledger, so a structure reads the way its payslip will.

## Third pass — pay structure moves onto Employees; Get Salary tidied (same day)

**Decision.** The separate Employee Payheads page is removed. A person's pay structure is set up, edited and reviewed in **Employees → Salary Details**, as in Zoho Payroll (profile → Salary Details), Keka (profile → Finances → Pay) and greytHR (employee → Salary). Payroll Management keeps only Payroll and Payheads (the rules). Sources: [Zoho – update salary](https://www.zoho.com/in/payroll/kb/employer/employees/update-salary.md) · [Keka – change one structure](https://help.keka.com/hc/en-us/articles/39946653903505-How-to-change-the-salary-structure-of-an-employee) · [greytHR – bulk salary](https://greythr.freshdesk.com/support/solutions/articles/1060000056434-how-can-admin-add-employees-salary-in-bulk-)

**What the page did that is kept.**
- "Who is not set up": a **Salary** filter (Set Up / Not Set Up) on the Employees listing.
- Salary runs per person: a **Salary Runs** table under the structure.
- The change log: pay changes are now rows in the record's **History** tab, field by field (old → new).

**Not yet covered.** Bulk set-up or revision for many people at once (the market does this with an Excel import and an effective date). Add it as a payroll tool if volumes need it, not as a second listing.

**Get Salary clean-up.**
- One header card: who, the month, and the three steps (the separate status pill is gone).
- Attendance opens with four facts (hours filed, standard hours, leave this month with unpaid flagged, leave balance), then the basis and the day fields.
- An approved month shows values, not disabled inputs.
- Ledger amounts are quiet fields with thousands separators, and nothing grabs focus after Get Salary.
- Rollover appears only when last month was approved.
- "Update Payheads" is now **Edit Pay Structure**, which opens the person's Employees tab with a link back to the month.
