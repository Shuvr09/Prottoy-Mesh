import React from "react";
import { Activity, Store, Bot, LogOut } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";

const SettingsModal = ({ isOpen, onClose, onNavigate }) => {
  if (!isOpen) return null;

  const settingsOptions = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: Activity,
      description: "View your main dashboard",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      hoverColor: "hover:bg-blue-100",
    },
    {
      id: "medicine-store",
      label: "Medicine Store",
      icon: Store,
      description: "Browse and order medicines",
      color: "text-green-600",
      bgColor: "bg-green-50",
      hoverColor: "hover:bg-green-100",
    },
    {
      id: "medicine-ai",
      label: "Medicine Help AI",
      icon: Bot,
      description: "Get AI assistance for medicines",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      hoverColor: "hover:bg-purple-100",
    },
    {
      id: "logout",
      label: "Log Out",
      icon: LogOut,
      description: "Sign out of your account",
      color: "text-red-600",
      bgColor: "bg-red-50",
      hoverColor: "hover:bg-red-100",
    },
  ];



  const handleOpenChange = (open) => {
    if (!open) onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md gap-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-center">Settings</DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">
            Manage your account and preferences
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3">
          {settingsOptions.map((option) => (
            <Card
              key={option.id}
              onClick={() => onNavigate(option.id)}
              className={`cursor-pointer transition-all duration-200 border-2 hover:border-primary/50 hover:shadow-md group ${option.hoverColor} bg-card`}
            >
              <CardContent className="flex items-center gap-4 p-4">
                <div
                  className={`w-10 h-10 ${option.bgColor} rounded-full flex items-center justify-center transition-transform group-hover:scale-110 duration-200`}
                >
                  <option.icon className={`w-5 h-5 ${option.color}`} />
                </div>
                <div className="flex-1 text-left">
                  <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {option.label}
                  </h4>
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {option.description}
                  </p>
                </div>
                <div className="text-muted-foreground group-hover:text-primary transition-colors">
                   {/* Optional: Add chevron right if desired, or keep clean */}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <DialogFooter className="sm:justify-center border-t pt-4 mt-2">
          <p className="text-xs text-muted-foreground text-center">
             Need help? Contact support via the dashboard.
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsModal;
