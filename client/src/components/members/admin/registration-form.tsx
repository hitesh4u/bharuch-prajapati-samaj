import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2 } from "lucide-react";
import { InsertMember, insertMemberSchema, type Member } from "@shared/schema";

export default function MemberRegistrationForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [sameAsCurrentAddress, setSameAsCurrentAddress] = useState(false);

  const form = useForm<InsertMember>({
    resolver: zodResolver(insertMemberSchema),
    defaultValues: {
      serialNumber: undefined,
      name: "",
      address: "",
      village: "",
      taluka: "",
      district: "",
      pincode: "",
      mobileNumber: "",
      educationDetail: "",
      jobBusiness: "",
      dateOfBirth: undefined,
      bloodGroup: "",
      email: "",
      nativeAddress: "",
      nativeVillage: "",
      nativeTaluka: "",
      nativeDistrict: "",
      nativePincode: "",
    },
  });

  useEffect(() => {
    if (sameAsCurrentAddress) {
      const { address, village, taluka, district, pincode } = form.getValues();
      form.setValue('nativeAddress', address);
      form.setValue('nativeVillage', village);
      form.setValue('nativeTaluka', taluka);
      form.setValue('nativeDistrict', district);
      form.setValue('nativePincode', pincode);
    }
  }, [sameAsCurrentAddress, form]);

  const createMutation = useMutation({
    mutationFn: async (data: InsertMember) => {
      const response = await apiRequest(
        "POST",
        "/api/members",
        data
      );
      const responseData = await response.json();
      return responseData as Member;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "members"] });
      toast({
        title: "Member registered",
        description: "The new member has been successfully added.",
      });
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message || "Failed to register the member. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertMember) => {
    // Convert dateOfBirth to proper format for API
    // Handle the "none" value for blood group
    const formattedData = {
      ...data,
      dateOfBirth: data.dateOfBirth ? data.dateOfBirth : undefined,
      bloodGroup: data.bloodGroup === "none" ? null : data.bloodGroup,
    };
    
    createMutation.mutate(formattedData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="serialNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Member Serial Number *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Enter serial number"
                    {...field}
                    onChange={(e) => {
                      const value = e.target.value;
                      field.onChange(value ? parseInt(value) : undefined);
                    }}
                    value={field.value ?? ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Member Name *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter member name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Address *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="village"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Village/Town *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter village or town" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="taluka"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Taluka *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter taluka" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="district"
            render={({ field }) => (
              <FormItem>
                <FormLabel>District *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter district" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="pincode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pincode</FormLabel>
                <FormControl>
                  <Input placeholder="Enter pincode" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="mobileNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mobile Number</FormLabel>
                <FormControl>
                  <Input placeholder="Enter mobile number" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="educationDetail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Education Detail</FormLabel>
                <FormControl>
                  <Input placeholder="Enter education detail" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="jobBusiness"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Job/Business</FormLabel>
                <FormControl>
                  <Input placeholder="Enter job or business" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date of Birth</FormLabel>
                <FormControl>
                  <Input 
                    type="date" 
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="bloodGroup"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Blood Group</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value || "none"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select blood group" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">Select</SelectItem>
                    <SelectItem value="A+">A+</SelectItem>
                    <SelectItem value="A-">A-</SelectItem>
                    <SelectItem value="B+">B+</SelectItem>
                    <SelectItem value="B-">B-</SelectItem>
                    <SelectItem value="AB+">AB+</SelectItem>
                    <SelectItem value="AB-">AB-</SelectItem>
                    <SelectItem value="O+">O+</SelectItem>
                    <SelectItem value="O-">O-</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input 
                    type="email" 
                    placeholder="Enter email address" 
                    {...field} 
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-6">
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium mb-4">Native Place Information</h3>
            
            <div className="flex items-center mb-4">
              <Checkbox 
                id="sameAsCurrentAddress" 
                checked={sameAsCurrentAddress}
                onCheckedChange={(checked) => {
                  setSameAsCurrentAddress(checked as boolean);
                }}
              />
              <label 
                htmlFor="sameAsCurrentAddress" 
                className="ml-2 text-sm font-medium cursor-pointer"
              >
                Same as Current Address
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="nativeAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Native Address</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter native address" 
                        {...field} 
                        value={field.value || ""} 
                        disabled={sameAsCurrentAddress}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nativeVillage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Native Village/Town</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter native village or town" 
                        {...field} 
                        value={field.value || ""} 
                        disabled={sameAsCurrentAddress}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nativeTaluka"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Native Taluka</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter native taluka" 
                        {...field} 
                        value={field.value || ""} 
                        disabled={sameAsCurrentAddress}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nativeDistrict"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Native District</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter native district" 
                        {...field} 
                        value={field.value || ""} 
                        disabled={sameAsCurrentAddress}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nativePincode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Native Pincode</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter native pincode" 
                        {...field} 
                        value={field.value || ""} 
                        disabled={sameAsCurrentAddress}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button 
            type="submit" 
            disabled={createMutation.isPending}
            className="w-full md:w-auto"
          >
            {createMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Registering...
              </>
            ) : (
              "Register Member"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}