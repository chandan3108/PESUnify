import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.js";
import { ThemeProvider } from "./context/ThemeContext.js";
import { Layout } from "./components/Layout.js";

// Pages
import { Login } from "./pages/Login.js";
import { Onboarding } from "./pages/Onboarding.js";
import { Dashboard } from "./pages/Dashboard.js";
import { FindYourPeople } from "./pages/FindYourPeople.js";
import { People } from "./pages/People.js";
import { Profile } from "./pages/Profile.js";
import { Connections } from "./pages/Connections.js";
import { Chat } from "./pages/Chat.js";
import { HackathonHub } from "./pages/HackathonHub.js";
import { TeamDetail } from "./pages/TeamDetail.js";
import { Communities } from "./pages/Communities.js";
import { CommunityDetail } from "./pages/CommunityDetail.js";
import { Events } from "./pages/Events.js";
import { EventDetail } from "./pages/EventDetail.js";
import { Resources } from "./pages/Resources.js";
import { Leaderboard } from "./pages/Leaderboard.js";
import { Settings } from "./pages/Settings.js";
import { Admin } from "./pages/Admin.js";
import { GlobalSearch } from "./pages/GlobalSearch.js";
import { EditProfile } from "./pages/EditProfile.js";
import { Clubs } from "./pages/Clubs.js";
import { ClubDetail } from "./pages/ClubDetail.js";
import { ClubReview } from "./pages/ClubReview.js";
import { RecruitmentDrive } from "./pages/RecruitmentDrive.js";
import { MyApplications } from "./pages/MyApplications.js";
import { CreateCommunity } from "./pages/CreateCommunity.js";
import { CreateEvent } from "./pages/CreateEvent.js";
import { CreateClub } from "./pages/CreateClub.js";

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent text-slate-400 text-xs font-semibold">
        Verifying student session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Layout>{children}</Layout>;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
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
            path="/find"
            element={
              <ProtectedRoute>
                <FindYourPeople />
              </ProtectedRoute>
            }
          />
          <Route
            path="/people"
            element={
              <ProtectedRoute>
                <People />
              </ProtectedRoute>
            }
          />
          <Route
            path="/u/:id"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/connections"
            element={
              <ProtectedRoute>
                <Connections />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat"
            element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat/:id"
            element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hackathon"
            element={
              <ProtectedRoute>
                <HackathonHub />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hackathon/:id"
            element={
              <ProtectedRoute>
                <HackathonHub />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teams/:id"
            element={
              <ProtectedRoute>
                <TeamDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/edit"
            element={
              <ProtectedRoute>
                <EditProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/clubs"
            element={
              <ProtectedRoute>
                <Clubs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/clubs/new"
            element={
              <ProtectedRoute>
                <CreateClub />
              </ProtectedRoute>
            }
          />
          <Route
            path="/clubs/:slug"
            element={
              <ProtectedRoute>
                <ClubDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/clubs/:slug/recruitment/:id/review"
            element={
              <ProtectedRoute>
                <ClubReview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruitments/:id"
            element={
              <ProtectedRoute>
                <RecruitmentDrive />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute>
                <MyApplications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/communities/new"
            element={
              <ProtectedRoute>
                <CreateCommunity />
              </ProtectedRoute>
            }
          />
          <Route
            path="/events/new"
            element={
              <ProtectedRoute>
                <CreateEvent />
              </ProtectedRoute>
            }
          />
          <Route
            path="/communities"
            element={
              <ProtectedRoute>
                <Communities />
              </ProtectedRoute>
            }
          />
          <Route
            path="/c/:slug"
            element={
              <ProtectedRoute>
                <CommunityDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/events"
            element={
              <ProtectedRoute>
                <Events />
              </ProtectedRoute>
            }
          />
          <Route
            path="/events/:id"
            element={
              <ProtectedRoute>
                <EventDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resources"
            element={
              <ProtectedRoute>
                <Resources />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leaderboard"
            element={
              <ProtectedRoute>
                <Leaderboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/search"
            element={
              <ProtectedRoute>
                <GlobalSearch />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </ThemeProvider>
  );
};
