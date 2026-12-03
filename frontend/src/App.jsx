import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/landing/Landing";
import Auth from "./components/auth/Auth";
import ForgotPassword from "./components/auth/ForgotPassword";
import SetNewPassword from "./components/auth/SetNewPassword";
import VerifyEmail from "./components/auth/VerifyEmail";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./admin/AdminRoute";
import AdminOverview from "./admin/pages/Overview";
import AdminUsers from "./admin/pages/Users";
import AdminUserProfile from "./admin/pages/UserProfile";
import AdminGroups from "./admin/pages/Groups";
import AdminGroupProfile from "./admin/pages/GroupProfile";
import AdminExpenseMonitoring from "./admin/pages/ExpenseMonitoring";
import AdminSettlementMonitoring from "./admin/pages/SettlementMonitoring";
import AdminReports from "./admin/pages/Reports";
import AdminSupport from "./admin/pages/Support";
import AdminCategories from "./admin/pages/Categories";
import AdminAnalytics from "./admin/pages/Analytics";
import AdminSettings from "./admin/pages/Settings";
import AdminAuditLogs from "./admin/pages/AuditLogs";
import Onboarding from "./pages/onboarding/Onboarding";
import OnboardingPersonalize from "./pages/onboarding/OnboardingPersonalize";
import ProfileSetup from "./pages/onboarding/ProfileSetup";
import ProfileSetupPreferences from "./pages/onboarding/ProfileSetupPreferences";
import EditProfile from "./pages/settings/EditProfile";
import AccountSettings from "./pages/settings/AccountSettings";
import SecuritySettings from "./pages/settings/SecuritySettings";
import PrivacySettings from "./pages/settings/PrivacySettings";
import NotificationSettings from "./pages/settings/NotificationSettings";
import CurrencySettings from "./pages/settings/CurrencySettings";
import LanguageSettings from "./pages/settings/LanguageSettings";
import ThemeSettings from "./pages/settings/ThemeSettings";
import Dashboard from "./pages/dashboard/Dashboard";
import Activity from "./pages/dashboard/Activity";
import Groups from "./pages/groups/Groups";
import CreateGroup from "./pages/groups/CreateGroup";
import GroupDetails from "./pages/groups/GroupDetails";
import GroupExpenses from "./pages/groups/GroupExpenses";
import AddExpense from "./pages/groups/AddExpense";
import GroupMembers from "./pages/groups/GroupMembers";
import GroupBalances from "./pages/groups/GroupBalances";
import GroupActivity from "./pages/groups/GroupActivity";
import GroupSettings from "./pages/groups/GroupSettings";
import LeaveGroup from "./pages/groups/LeaveGroup";
import EditGroup from "./pages/groups/EditGroup";
import AddMembers from "./pages/groups/AddMembers";
import Notifications from "./pages/dashboard/Notifications";
import QuickActions from "./pages/dashboard/QuickActions";
import Expenses from "./pages/expenses/Expenses";
import ExpenseDetails from "./pages/expenses/ExpenseDetails";
import SplitExpense from "./pages/expenses/SplitExpense";
import ManageParticipants from "./pages/groups/ManageParticipants";
import EditExpense from "./pages/expenses/EditExpense";
import DeleteExpense from "./pages/expenses/DeleteExpense";
import RecurringExpenses from "./pages/expenses/RecurringExpenses";
import ExpenseHistory from "./pages/expenses/ExpenseHistory";
import Categories from "./pages/expenses/Categories";
import Friends from "./pages/friends/Friends";
import AddFriend from "./pages/friends/AddFriend";
import FriendRequests from "./pages/friends/FriendRequests";
import FriendManage from "./pages/friends/FriendManage";
import FriendProfile from "./pages/friends/FriendProfile";
import FriendTransactions from "./pages/friends/FriendTransactions";
import FriendBalances from "./pages/friends/FriendBalances";
import FriendActivity from "./pages/friends/FriendActivity";
import OverallBalances from "./pages/balances/OverallBalances";
import WhoOwesWhom from "./pages/balances/WhoOwesWhom";
import SettleUp from "./pages/balances/SettleUp";
import PaymentConfirmation from "./pages/balances/PaymentConfirmation";
import PendingSettlements from "./pages/balances/PendingSettlements";
import SettlementHistory from "./pages/balances/SettlementHistory";
import SettlementDetails from "./pages/balances/SettlementDetails";
import SimplifyDebts from "./pages/balances/SimplifyDebts";
import PaymentMethods from "./pages/balances/PaymentMethods";
import Analytics from "./pages/analytics/Analytics";
import YearlyReport from "./pages/analytics/YearlyReport";
import MonthlyReport from "./pages/analytics/MonthlyReport";
import CategoryDrift from "./pages/expenses/CategoryDrift";
import GroupAnalysis from "./pages/groups/GroupAnalysis";
import CategoryAnalysis from "./pages/analytics/CategoryAnalysis";
import GroupWiseAnalysis from "./pages/analytics/GroupWiseAnalysis";
import IndividualSpending from "./pages/analytics/IndividualSpending";
import ExpenseTrends from "./pages/analytics/ExpenseTrends";
import ReportBuilder from "./pages/analytics/ReportBuilder";
import DownloadStatements from "./pages/analytics/DownloadStatements";
import ReportIncident from "./pages/reports/ReportIncident";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth initialMode="login" />} />
        <Route path="/signup" element={<Auth initialMode="signup" />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/set-new-password" element={<SetNewPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminOverview />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUsers />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/groups"
          element={
            <AdminRoute>
              <AdminGroups />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/groups/:id"
          element={
            <AdminRoute>
              <AdminGroupProfile />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/expenses"
          element={
            <AdminRoute>
              <AdminExpenseMonitoring />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/settlements"
          element={
            <AdminRoute>
              <AdminSettlementMonitoring />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <AdminRoute>
              <AdminReports />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/support"
          element={
            <AdminRoute>
              <AdminSupport />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <AdminRoute>
              <AdminCategories />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <AdminRoute>
              <AdminAnalytics />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <AdminRoute>
              <AdminSettings />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/audit-logs"
          element={
            <AdminRoute>
              <AdminAuditLogs />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/users/:id"
          element={
            <AdminRoute>
              <AdminUserProfile />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/overview"
          element={
            <AdminRoute>
              <AdminOverview />
            </AdminRoute>
          }
        />
        <Route
          path="/report-incident"
          element={
            <ProtectedRoute>
              <ReportIncident />
            </ProtectedRoute>
          }
        />
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <Onboarding />
            </ProtectedRoute>
          }
        />
        <Route
          path="/onboarding/personalize"
          element={
            <ProtectedRoute>
              <OnboardingPersonalize />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile-setup"
          element={
            <ProtectedRoute>
              <ProfileSetup />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile-setup/preferences"
          element={
            <ProtectedRoute>
              <ProfileSetupPreferences />
            </ProtectedRoute>
          }
        />
        <Route
          path="/edit-profile"
          element={
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/account-settings"
          element={
            <ProtectedRoute>
              <AccountSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/security-settings"
          element={
            <ProtectedRoute>
              <SecuritySettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/privacy-settings"
          element={
            <ProtectedRoute>
              <PrivacySettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notification-settings"
          element={
            <ProtectedRoute>
              <NotificationSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/currency-settings"
          element={
            <ProtectedRoute>
              <CurrencySettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/language-settings"
          element={
            <ProtectedRoute>
              <LanguageSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/theme-settings"
          element={
            <ProtectedRoute>
              <ThemeSettings />
            </ProtectedRoute>
          }
        />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/activity" element={<Activity />} />
        <Route path="/balances" element={<OverallBalances />} />
        <Route path="/who-owes-whom" element={<WhoOwesWhom />} />
        <Route path="/settle-up" element={<SettleUp />} />
        <Route path="/payment-confirmation" element={<PaymentConfirmation />} />
        <Route path="/pending-settlements" element={<PendingSettlements />} />
        <Route path="/settlement-history" element={<SettlementHistory />} />
        <Route path="/settlement-details" element={<SettlementDetails />} />
        <Route path="/simplify-debts" element={<SimplifyDebts />} />
        <Route path="/payment-methods" element={<PaymentMethods />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/yearly-report" element={<YearlyReport />} />
        <Route path="/monthly-report" element={<MonthlyReport />} />
        <Route path="/category-drift" element={<CategoryDrift />} />
        <Route path="/category-analysis" element={<CategoryAnalysis />} />
        <Route path="/group-wise-analysis" element={<GroupWiseAnalysis />} />
        <Route path="/individual-spending" element={<IndividualSpending />} />
        <Route path="/expense-trends" element={<ExpenseTrends />} />
        <Route path="/report-builder" element={<ReportBuilder />} />
        <Route path="/download-statements" element={<DownloadStatements />} />
        <Route path="/group-analysis" element={<GroupAnalysis />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/create-group" element={<CreateGroup />} />
        <Route path="/group-details" element={<GroupDetails />} />
        <Route path="/group-expenses" element={<GroupExpenses />} />
        <Route path="/group-expenses/add" element={<AddExpense />} />
        <Route path="/group-members" element={<GroupMembers />} />
        <Route path="/group-balances" element={<GroupBalances />} />
        <Route path="/group-activity" element={<GroupActivity />} />
        <Route path="/group-settings" element={<GroupSettings />} />
        <Route path="/group-edit" element={<EditGroup />} />
        <Route path="/group-leave" element={<LeaveGroup />} />
        <Route path="/group-members/add" element={<AddMembers />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/quick-actions" element={<QuickActions />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/expense-details" element={<ExpenseDetails />} />
        <Route path="/split-expense" element={<SplitExpense />} />
        <Route path="/group-members/manage" element={<ManageParticipants />} />
        <Route path="/expense-edit" element={<EditExpense />} />
        <Route path="/expense-delete" element={<DeleteExpense />} />
        <Route path="/recurring-expenses" element={<RecurringExpenses />} />
        <Route path="/expense-history" element={<ExpenseHistory />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/friends" element={<Friends />} />
        <Route path="/add-friend" element={<AddFriend />} />
        <Route path="/friend-requests" element={<FriendRequests />} />
        <Route path="/friend-manage" element={<Navigate to="/friends" replace />} />
        <Route path="/friend-manage/:id" element={<FriendManage />} />
        <Route path="/friend-profile" element={<Navigate to="/friends" replace />} />
        <Route path="/friend-profile/:id" element={<FriendProfile />} />
        <Route path="/friend-transactions" element={<Navigate to="/friends" replace />} />
        <Route path="/friend-transactions/:id" element={<FriendTransactions />} />
        <Route path="/friend-balances" element={<Navigate to="/friends" replace />} />
        <Route path="/friend-balances/:id" element={<FriendBalances />} />
        <Route path="/friend-activity" element={<Navigate to="/friends" replace />} />
        <Route path="/friend-activity/:id" element={<FriendActivity />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/activity"
          element={
            <ProtectedRoute>
              <Activity />
            </ProtectedRoute>
          }
        />
        <Route
          path="/groups"
          element={
            <ProtectedRoute>
              <Groups />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-group"
          element={
            <ProtectedRoute>
              <CreateGroup />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group-details"
          element={
            <ProtectedRoute>
              <GroupDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group-expenses"
          element={
            <ProtectedRoute>
              <GroupExpenses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group-expenses/add"
          element={
            <ProtectedRoute>
              <AddExpense />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group-members"
          element={
            <ProtectedRoute>
              <GroupMembers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group-balances"
          element={
            <ProtectedRoute>
              <GroupBalances />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group-activity"
          element={
            <ProtectedRoute>
              <GroupActivity />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group-settings"
          element={
            <ProtectedRoute>
              <GroupSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group-edit"
          element={
            <ProtectedRoute>
              <EditGroup />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group-leave"
          element={
            <ProtectedRoute>
              <LeaveGroup />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group-members/add"
          element={
            <ProtectedRoute>
              <AddMembers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quick-actions"
          element={
            <ProtectedRoute>
              <QuickActions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expenses"
          element={
            <ProtectedRoute>
              <Expenses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expense-details"
          element={
            <ProtectedRoute>
              <ExpenseDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/split-expense"
          element={
            <ProtectedRoute>
              <SplitExpense />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group-members/manage"
          element={
            <ProtectedRoute>
              <ManageParticipants />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expense-edit"
          element={
            <ProtectedRoute>
              <EditExpense />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expense-delete"
          element={
            <ProtectedRoute>
              <DeleteExpense />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
