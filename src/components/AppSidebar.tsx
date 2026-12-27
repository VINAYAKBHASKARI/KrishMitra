import { NavLink } from "react-router-dom";
import {
  LogOut,
  Home,
  Sprout,
  BarChart3,
  Beaker,
  ClipboardList,
  History,
  CloudSun,
  Lightbulb,
  Settings,
  MapPin,
  MessageCircle,
  User,
  Sparkles,
  Camera,
  BookOpen,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/auth/AuthContext";

export function AppSidebar() {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const sections = [
    {
      label: t("nav.overview"),
      items: [
        { title: t("nav.dashboard"), url: "/dashboard", icon: Home },
      ],
    },
    {
      label: t("nav.predictions"),
      items: [
        { title: t("common.newPrediction"), url: "/new-prediction", icon: Sparkles },
        { title: t("nav.cropRecommendation"), url: "/crop-recommendation", icon: Sprout },
        { title: t("nav.landAnalysis"), url: "/land-analysis", icon: Camera },
        { title: t("nav.exploreCrops"), url: "/explore-crops", icon: BookOpen },
        { title: t("nav.yieldPrediction"), url: "/yield-prediction", icon: BarChart3 },
        { title: t("nav.fertilizerPlan"), url: "/fertilizer-plan", icon: Beaker },
        { title: t("nav.results"), url: "/results", icon: ClipboardList },
        { title: t("nav.history"), url: "/history", icon: History },
      ],
    },
    {
      label: t("nav.fieldTools"),
      items: [
        { title: t("nav.weather"), url: "/weather", icon: CloudSun },
        { title: t("nav.map"), url: "/map", icon: MapPin },
        { title: t("nav.smartTips"), url: "/smart-tips", icon: Lightbulb },
        { title: t("nav.aiChat"), url: "/chat", icon: MessageCircle },
      ],
    },
    {
      label: t("nav.workspace"),
      items: [
        { title: t("nav.profile"), url: "/profile", icon: User },
        { title: t("nav.settings"), url: "/settings", icon: Settings },
      ],
    },
  ];

  const displayName = user?.user_metadata.full_name || user?.email;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch (error) {
      console.error("Sign out failed:", error);
      toast.error(error instanceof Error ? error.message : "Could not sign out.");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <Sidebar className="border-r border-border">
      <SidebarHeader className="p-0">
        <NavLink
          to="/"
          className="flex items-center gap-3 px-4 py-4 border-b border-border hover:bg-muted/40 transition-smooth"
        >
          <div className="p-2 bg-primary rounded-xl shadow-sm">
            <Sprout className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-base leading-tight tracking-tight truncate">KrishiMitra</h2>
            <p className="text-[11px] text-muted-foreground truncate">Smart Agriculture Platform</p>
          </div>
        </NavLink>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2">
        {sections.map((section) => (
          <SidebarGroup key={section.label} className="py-1.5">
            <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80 px-2">
              {section.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        className={({ isActive }) =>
                          isActive
                            ? "bg-primary/10 text-primary font-medium rounded-lg"
                            : "text-foreground/80 hover:bg-muted hover:text-foreground rounded-lg transition-colors"
                        }
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-border">
        <div className="mb-2 flex min-w-0 items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">{displayName || "Signed-in farmer"}</p>
            {user?.email && user.user_metadata.full_name && (
              <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
            )}
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Sign out"
            className="shrink-0 rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <div className="rounded-lg bg-primary/5 border border-primary/15 px-3 py-2.5">
          <p className="text-xs font-medium text-foreground">Live Weather Connected</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Open-Meteo forecasts &amp; local offline analysis ready.
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
