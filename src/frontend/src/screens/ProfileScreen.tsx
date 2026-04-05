import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Check,
  Edit2,
  Loader2,
  LogIn,
  LogOut,
  Shield,
  User,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSaveProfile, useUserProfile } from "../hooks/useQueries";

export function ProfileScreen() {
  const { identity, login, clear, isLoggingIn } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: profile, isLoading } = useUserProfile();
  const saveProfile = useSaveProfile();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");

  const principal = identity?.getPrincipal().toString();
  const shortPrincipal = principal
    ? `${principal.slice(0, 8)}...${principal.slice(-5)}`
    : "";

  const startEdit = () => {
    setName(profile?.name ?? "");
    setEditing(true);
  };

  const handleSave = async () => {
    try {
      await saveProfile.mutateAsync({ name });
      setEditing(false);
      toast.success("Profile saved!");
    } catch {
      toast.error("Failed to save profile");
    }
  };

  return (
    <div className="flex flex-col min-h-full">
      <div className="brand-gradient px-4 pt-10 pb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/30 flex items-center justify-center">
            <User size={32} className="text-white" />
          </div>
          <div>
            {isAuthenticated ? (
              <>
                <p className="text-white font-bold text-lg">
                  {profile?.name || "ShopLink User"}
                </p>
                <p className="text-white/70 text-xs">{shortPrincipal}</p>
              </>
            ) : (
              <>
                <p className="text-white font-bold text-lg">Welcome!</p>
                <p className="text-white/70 text-xs">
                  Login to access your profile
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {!isAuthenticated ? (
          <div className="space-y-4">
            <div className="bg-card rounded-xl p-6 text-center shadow-card">
              <p className="text-4xl mb-3">👤</p>
              <h2 className="font-bold text-lg mb-2">Login to ShopLink</h2>
              <p className="text-sm text-muted-foreground mb-5">
                Access your wishlist, track orders and get personalized deals
              </p>
              <Button
                onClick={login}
                disabled={isLoggingIn}
                className="w-full brand-gradient text-white border-0 gap-2 h-11"
                data-ocid="profile.primary_button"
              >
                {isLoggingIn ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <LogIn size={16} />
                )}
                {isLoggingIn ? "Logging in..." : "Login with Internet Identity"}
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: "🛒", label: "Multi-Platform" },
                { icon: "💰", label: "Best Prices" },
                { icon: "🔔", label: "Deal Alerts" },
              ].map((f) => (
                <div
                  key={f.label}
                  className="bg-card rounded-xl p-3 text-center shadow-xs"
                >
                  <p className="text-2xl mb-1">{f.icon}</p>
                  <p className="text-xs font-semibold text-muted-foreground">
                    {f.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : isLoading ? (
          <div className="space-y-3" data-ocid="profile.loading_state">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Profile Card */}
            <Card className="shadow-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <User size={16} className="text-primary" />
                    <span className="font-semibold text-sm">Profile</span>
                  </div>
                  {!editing && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={startEdit}
                      className="h-7 text-xs gap-1"
                      data-ocid="profile.edit_button"
                    >
                      <Edit2 size={12} /> Edit
                    </Button>
                  )}
                </div>

                {editing ? (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="name" className="text-xs">
                        Display Name
                      </Label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="mt-1"
                        data-ocid="profile.input"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 brand-gradient text-white border-0 gap-1"
                        onClick={handleSave}
                        disabled={saveProfile.isPending}
                        data-ocid="profile.save_button"
                      >
                        {saveProfile.isPending ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Check size={12} />
                        )}
                        Save
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setEditing(false)}
                        data-ocid="profile.cancel_button"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Name</p>
                      <p className="text-sm font-medium">
                        {profile?.name || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Principal ID
                      </p>
                      <p className="text-xs font-mono text-muted-foreground truncate">
                        {principal}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Account Info */}
            <Card className="shadow-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Shield size={16} className="text-primary" />
                  <span className="font-semibold text-sm">Account</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Authentication
                  </span>
                  <Badge className="bg-green-100 text-green-700 border-green-200">
                    Active
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Logout */}
            <Button
              variant="outline"
              className="w-full border-red-200 text-red-600 hover:bg-red-50 gap-2"
              onClick={clear}
              data-ocid="profile.delete_button"
            >
              <LogOut size={16} />
              Logout
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
