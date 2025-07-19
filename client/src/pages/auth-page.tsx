import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema, type InsertUser } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Key, Phone } from "lucide-react";
import { Redirect } from "wouter";

type LoginData = {
  username: string;
  password: string;
};

export default function AuthPage() {
  const { user, login, register } = useAuth();
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  const loginForm = useForm<LoginData>({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const registerForm = useForm<InsertUser>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
      email: "",
    },
  });

  // Redirect if already logged in
  if (user) {
    return <Redirect to="/" />;
  }

  const handleRegister = async (data: InsertUser) => {
    console.log("Registration form data:", { ...data, password: '[REDACTED]' });
    try {
      await register(data);
    } catch (error) {
      console.error("Registration error:", error);
    }
  };

  const handleLogin = async (data: LoginData) => {
    console.log("Login attempt for user:", data.username);
    try {
      await login(data);
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side - Auth forms */}
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="w-full max-w-md p-6">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "login" | "register")}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <Form {...loginForm}>
                <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                  <FormField
                    control={loginForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mobile Number</FormLabel>
                        <FormControl>
                          <Input {...field} type="tel" placeholder="Enter your mobile number" required />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={loginForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input {...field} type="password" placeholder="Enter your password" required />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full" disabled={loginForm.formState.isSubmitting}>
                    {loginForm.formState.isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Login"
                    )}
                  </Button>
                </form>
              </Form>

              {/* Password Reset Help */}
              <Alert className="mt-4 bg-blue-50 border-blue-200">
                <Key className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-2">
                    <p className="font-semibold text-blue-900">Forgot your password or having trouble logging in?</p>
                    <p className="text-blue-800">Contact our admin team for password reset:</p>
                    <div className="space-y-1">
                      <p className="flex items-center gap-2">
                        <Phone className="h-3 w-3" />
                        <span className="font-medium">Hitesh Bhai:</span>{" "}
                        <a href="tel:9429427319" className="text-blue-600 hover:underline font-medium">9429427319</a>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="h-3 w-3" />
                        <span className="font-medium">Manish Bhai:</span>{" "}
                        <a href="tel:9998946476" className="text-blue-600 hover:underline font-medium">9998946476</a>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="h-3 w-3" />
                        <span className="font-medium">Manu Bhai:</span>{" "}
                        <a href="tel:9662054493" className="text-blue-600 hover:underline font-medium">9662054493</a>
                      </p>
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            </TabsContent>

            <TabsContent value="register">
              <Form {...registerForm}>
                <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                  <FormField
                    control={registerForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mobile Number</FormLabel>
                        <FormControl>
                          <Input {...field} type="tel" placeholder="Enter your mobile number" required />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={registerForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input {...field} type="email" placeholder="Enter your email" required />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={registerForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input {...field} type="password" placeholder="Choose a password" required />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full" disabled={registerForm.formState.isSubmitting}>
                    {registerForm.formState.isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Register"
                    )}
                  </Button>
                </form>
              </Form>
            </TabsContent>
          </Tabs>
        </Card>
      </div>

      {/* Right side - Hero section */}
      <div className="hidden lg:flex flex-1 bg-primary/10 items-center justify-center p-12">
        <div className="max-w-lg text-center">
          <h1 className="text-4xl font-bold mb-6">Welcome to Bharuch Prajapati Samaj</h1>
          <p className="text-lg text-muted-foreground mb-8">
            Join our community to connect with others and access our matrimonial services.
          </p>
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div className="bg-card p-4 rounded-lg">
              <h3 className="font-semibold mb-2">For Members</h3>
              <p className="text-muted-foreground">Access exclusive matrimonial profiles and connect with potential matches.</p>
            </div>
            <div className="bg-card p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Community First</h3>
              <p className="text-muted-foreground">A trusted platform built specifically for our community members.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}