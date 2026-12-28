"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { Skeleton } from "@/Components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { BD_DISTRICTS, getThanasForDistrict } from "@/lib/data/bdLocations";
import { useCreateCustomerAddress } from "@/lib/hooks/api/account/createAddress";
import { useDeleteCustomerAddress } from "@/lib/hooks/api/account/deleteAddress";
import { useGetCustomerAddresses } from "@/lib/hooks/api/account/getAddresses";
import { useUpdateCustomerAddress } from "@/lib/hooks/api/account/updateAddress";
import type { CustomerAddress } from "@/lib/types/accountTypes";
import {
  customerAddressSchema,
  type CustomerAddressFormValues,
} from "@/lib/validation/accountSchemas";

type FormMode =
  | { kind: "closed" }
  | { kind: "create" }
  | { kind: "edit"; address: CustomerAddress };

interface AddressFormProps {
  mode: Exclude<FormMode, { kind: "closed" }>;
  onCancel: () => void;
  onComplete: () => void;
}

function AddressForm({ mode, onCancel, onComplete }: AddressFormProps) {
  const [formError, setFormError] = useState<string | null>(null);
  const createMutation = useCreateCustomerAddress();
  const updateMutation = useUpdateCustomerAddress();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    control,
    setError,
    setValue,
    formState: { errors },
  } = useForm<CustomerAddressFormValues>({
    resolver: zodResolver(customerAddressSchema),
    defaultValues:
      mode.kind === "edit"
        ? {
            district: mode.address.district,
            thana: mode.address.thana,
            address: mode.address.address,
            is_default: mode.address.is_default,
          }
        : {
            district: "",
            thana: "",
            address: "",
            is_default: false,
          },
  });

  const selectedDistrict = useWatch({ control, name: "district" }) ?? "";
  const selectedThana = useWatch({ control, name: "thana" }) ?? "";
  const districtNames = BD_DISTRICTS.map((district) => district.name);
  const trimmedDistrict = selectedDistrict.trim();
  const selectableDistricts =
    trimmedDistrict && !districtNames.includes(trimmedDistrict)
      ? [trimmedDistrict, ...districtNames]
      : districtNames;
  const districtItems = selectableDistricts.map((name) => ({
    value: name,
    label: name,
  }));
  const thanaSuggestions = getThanasForDistrict(selectedDistrict);
  const trimmedThana = selectedThana.trim();
  const selectableThanas =
    trimmedThana && !thanaSuggestions.includes(trimmedThana)
      ? [trimmedThana, ...thanaSuggestions]
      : thanaSuggestions;
  const thanaItems = selectableThanas.map((name) => ({
    value: name,
    label: name,
  }));

  const onSubmit = async (values: CustomerAddressFormValues) => {
    setFormError(null);
    const payload = {
      district: values.district.trim(),
      thana: values.thana.trim(),
      address: values.address.trim(),
      is_default: values.is_default,
    };

    try {
      if (mode.kind === "create") {
        await createMutation.mutateAsync(payload);
        toast.success("Address saved.");
      } else {
        await updateMutation.mutateAsync({
          addressId: mode.address.id,
          payload,
        });
        toast.success("Address updated.");
      }
      onComplete();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors.district) {
          setError("district", { message: error.fieldErrors.district });
        }
        if (error.fieldErrors.thana) {
          setError("thana", { message: error.fieldErrors.thana });
        }
        if (error.fieldErrors.address) {
          setError("address", { message: error.fieldErrors.address });
        }
        const message =
          error.detail || "Could not save the address. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }
      setFormError("Could not save the address. Please try again.");
      toast.error("Could not save the address. Please try again.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4 rounded-xl border border-border bg-muted/30 p-4"
      noValidate
    >
      <h3 className="text-sm font-semibold text-foreground">
        {mode.kind === "create"
          ? "Add a delivery address"
          : "Edit delivery address"}
      </h3>

      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="account-address-district">District</Label>
          <Select
            value={selectedDistrict || null}
            items={districtItems}
            onValueChange={(value) => {
              const next = value ?? "";
              setValue("district", next, {
                shouldValidate: true,
                shouldDirty: true,
              });
              setValue("thana", "", { shouldValidate: false });
            }}
            disabled={isPending}
          >
            <SelectTrigger
              id="account-address-district"
              aria-invalid={Boolean(errors.district)}
            >
              <SelectValue placeholder="Search or enter district" />
            </SelectTrigger>
            <SelectContent>
              {districtItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.district?.message ? (
            <p className="text-sm text-destructive">{errors.district.message}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="account-address-thana">Thana / Upazila</Label>
          <Select
            value={selectedThana || null}
            items={thanaItems}
            onValueChange={(value) => {
              const next = value ?? "";
              setValue("thana", next, {
                shouldValidate: true,
                shouldDirty: true,
              });
            }}
            disabled={!selectedDistrict || selectableThanas.length === 0 || isPending}
          >
            <SelectTrigger
              id="account-address-thana"
              aria-invalid={Boolean(errors.thana)}
              aria-describedby="account-address-thana-hint"
            >
              <SelectValue placeholder="Search or enter thana" />
            </SelectTrigger>
            <SelectContent>
              {thanaItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p
            id="account-address-thana-hint"
            className="text-xs text-muted-foreground"
          >
            Select a district to see thana suggestions.
          </p>
          {errors.thana?.message ? (
            <p className="text-sm text-destructive">{errors.thana.message}</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="account-address-line">Full address</Label>
        <textarea
          id="account-address-line"
          rows={3}
          placeholder="House, road, area"
          aria-invalid={Boolean(errors.address)}
          disabled={isPending}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive"
          {...register("address")}
        />
        {errors.address?.message ? (
          <p className="text-sm text-destructive">{errors.address.message}</p>
        ) : null}
      </div>

      <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          className="size-4 rounded border-input accent-primary"
          disabled={isPending}
          {...register("is_default")}
        />
        <span>Set as default delivery address</span>
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? "Saving..." : "Save address"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function AccountAddressesSection() {
  const [formMode, setFormMode] = useState<FormMode>({ kind: "closed" });
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [settingDefaultId, setSettingDefaultId] = useState<number | null>(null);

  const {
    data: addresses,
    isLoading,
    isError,
    refetch,
  } = useGetCustomerAddresses();
  const updateMutation = useUpdateCustomerAddress();
  const deleteMutation = useDeleteCustomerAddress();

  const handleSetDefault = async (addressId: number) => {
    setSettingDefaultId(addressId);
    try {
      await updateMutation.mutateAsync({
        addressId,
        payload: { is_default: true },
      });
      toast.success("Default address updated.");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.detail || "Could not save the address. Please try again."
          : "Could not save the address. Please try again.";
      toast.error(message);
    } finally {
      setSettingDefaultId(null);
    }
  };

  const handleDelete = async (addressId: number) => {
    try {
      await deleteMutation.mutateAsync(addressId);
      setConfirmDeleteId(null);
      if (formMode.kind === "edit" && formMode.address.id === addressId) {
        setFormMode({ kind: "closed" });
      }
      toast.success("Address deleted.");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.detail || "Could not delete the address. Please try again."
          : "Could not delete the address. Please try again.";
      toast.error(message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Saved addresses</CardTitle>
        <CardDescription>
          Keep your delivery addresses ready for faster checkout.
        </CardDescription>
        {formMode.kind === "closed" ? (
          <CardAction>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setConfirmDeleteId(null);
                setFormMode({ kind: "create" });
              }}
            >
              <Plus size={16} aria-hidden="true" />
              Add address
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {formMode.kind !== "closed" ? (
          <AddressForm
            key={formMode.kind === "edit" ? `edit-${formMode.address.id}` : "create"}
            mode={formMode}
            onCancel={() => setFormMode({ kind: "closed" })}
            onComplete={() => setFormMode({ kind: "closed" })}
          />
        ) : null}

        {isLoading ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-20 w-full rounded-lg" />
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <p>Could not load your saved addresses. Please try again.</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
            >
              Try again
            </Button>
          </div>
        ) : !addresses || addresses.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-8 text-center">
            <MapPin
              size={24}
              className="text-muted-foreground"
              aria-hidden="true"
            />
            <p className="font-medium text-foreground">
              No saved addresses yet
            </p>
            <p className="text-sm text-muted-foreground">
              Add a delivery address to reuse it on future orders.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {addresses.map((item) => {
              const isConfirmingDelete = confirmDeleteId === item.id;
              const isSettingThisDefault = settingDefaultId === item.id;

              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-foreground">
                          {item.district}, {item.thana}
                        </span>
                        {item.is_default ? (
                          <Badge variant="secondary">Default</Badge>
                        ) : null}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {item.address}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {!item.is_default ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isSettingThisDefault || updateMutation.isPending}
                          onClick={() => void handleSetDefault(item.id)}
                        >
                          {isSettingThisDefault ? "Updating..." : "Set as default"}
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          setFormMode({ kind: "edit", address: item });
                        }}
                      >
                        <Pencil size={14} aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmDeleteId(item.id)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </div>

                  {isConfirmingDelete ? (
                    <div
                      role="alert"
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm"
                    >
                      <span className="text-destructive">
                        Delete this saved address?
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={deleteMutation.isPending}
                          onClick={() => void handleDelete(item.id)}
                        >
                          Confirm delete
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={deleteMutation.isPending}
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
