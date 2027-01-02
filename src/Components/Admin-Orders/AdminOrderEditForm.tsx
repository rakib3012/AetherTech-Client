"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { ApiError } from "@/lib/api/client";
import { BD_DISTRICTS, findDistrict } from "@/lib/data/bdLocations";
import { useEditAdminOrder } from "@/lib/hooks/api/adminOrders";
import { canEditCustomerFields } from "@/lib/orders/adminOrderState";
import type { AdminOrderDetail, AdminOrderEditPayload } from "@/lib/types/adminOrderTypes";
import {
  getBdPhoneValidationError,
  sanitizeBdPhoneInput,
} from "@/lib/validation/authSchemas";

interface AdminOrderEditFormProps {
  order: AdminOrderDetail;
  role: string;
  embedded?: boolean;
  onCancel?: () => void;
  onSaved?: () => void;
}

const SORTED_DISTRICTS = [...BD_DISTRICTS].sort((a, b) =>
  a.name.localeCompare(b.name),
);

export function AdminOrderEditForm({
  order,
  role,
  embedded = false,
  onCancel,
  onSaved,
}: AdminOrderEditFormProps) {
  const canEditCustomer = canEditCustomerFields(role);
  const canonicalDistrict = findDistrict(order.district)?.name ?? order.district;
  const [name, setName] = useState(order.name);
  const [phone, setPhone] = useState(order.phone);
  const [district, setDistrict] = useState(canonicalDistrict);
  const [thana, setThana] = useState(order.thana);
  const [address, setAddress] = useState(order.address);
  const [note, setNote] = useState(order.note ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const editOrder = useEditAdminOrder();

  const matchingDistrict = findDistrict(district);
  const districtOptions =
    district && !matchingDistrict
      ? [district, ...SORTED_DISTRICTS.map((entry) => entry.name)]
      : SORTED_DISTRICTS.map((entry) => entry.name);
  const baseThanas = matchingDistrict?.thanas ?? [];
  const thanaOptions =
    thana && !baseThanas.includes(thana)
      ? [thana, ...baseThanas]
      : [...baseThanas];

  const phoneValidationError = canEditCustomer
    ? getBdPhoneValidationError(phone)
    : null;
  const showPhoneError =
    canEditCustomer &&
    (phone.length > 0 || submitAttempted) &&
    phoneValidationError !== null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitAttempted(true);
    setError(null);
    setSaved(false);
    if (canEditCustomer) {
      const phoneError = getBdPhoneValidationError(phone);
      if (phoneError) {
        setError(phoneError);
        return;
      }
    }
    const payload: AdminOrderEditPayload = canEditCustomer
      ? {
          name: name.trim(),
          phone: phone.trim(),
          district: district.trim(),
          thana: thana.trim(),
          address: address.trim(),
          note: note.trim() || null,
        }
      : {
          address: address.trim(),
          note: note.trim() || null,
        };
    try {
      await editOrder.mutateAsync({ orderId: order.id, payload });
      setSaved(true);
      onSaved?.();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.detail : "Could not update the order.");
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Customer name</Label>
              <Input
                id="edit-name"
                value={name}
                disabled={!canEditCustomer}
                onChange={(event) => setName(event.currentTarget.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-phone">Phone number</Label>
              <Input
                id="edit-phone"
                type="tel"
                inputMode="numeric"
                maxLength={11}
                pattern="01[3-9][0-9]{8}"
                placeholder="01712345678"
                value={phone}
                disabled={!canEditCustomer}
                aria-invalid={showPhoneError}
                onChange={(event) =>
                  setPhone(sanitizeBdPhoneInput(event.currentTarget.value))
                }
              />
              {showPhoneError ? (
                <p role="alert" className="text-sm text-destructive">
                  {phoneValidationError}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-district">District</Label>
              <Select
                value={district || null}
                disabled={!canEditCustomer}
                onValueChange={(value) => {
                  const nextDistrict = value ?? "";
                  setDistrict(nextDistrict);
                  setThana("");
                }}
              >
                <SelectTrigger id="edit-district">
                  <SelectValue placeholder="Select district" />
                </SelectTrigger>
                <SelectContent>
                  {districtOptions.map((entry) => (
                    <SelectItem key={entry} value={entry}>
                      {entry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-thana">Thana / Upazila</Label>
              <Select
                value={thana || null}
                disabled={!canEditCustomer || !district || thanaOptions.length === 0}
                onValueChange={(value) => setThana(value ?? "")}
              >
                <SelectTrigger id="edit-thana">
                  <SelectValue placeholder="Select thana / upazila" />
                </SelectTrigger>
                <SelectContent>
                  {thanaOptions.map((entry) => (
                    <SelectItem key={entry} value={entry}>
                      {entry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="edit-address">Full address</Label>
              <Input
                id="edit-address"
                value={address}
                onChange={(event) => setAddress(event.currentTarget.value)}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="edit-note">Delivery note (optional)</Label>
              <Input
                id="edit-note"
                value={note}
                onChange={(event) => setNote(event.currentTarget.value)}
              />
            </div>
          </div>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          {saved ? (
            <p role="status" className="text-sm text-muted-foreground">
              Order updated.
            </p>
          ) : null}
          <div className="flex flex-wrap justify-end gap-2 pt-2">
            {onCancel ? (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={editOrder.isPending}
              >
                Cancel
              </Button>
            ) : null}
            <Button type="submit" disabled={editOrder.isPending}>
              {editOrder.isPending ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
  );

  if (embedded) {
    return formContent;
  }

  return (
    <Card className="print:hidden">
      <CardHeader>
        <CardTitle className="text-lg">
          <h2>Edit order</h2>
        </CardTitle>
        <CardDescription>
          {canEditCustomer
            ? "Name, phone, district, thana, address and note can be edited."
            : "Operators can edit only the delivery address and note."}
        </CardDescription>
      </CardHeader>
      <CardContent>{formContent}</CardContent>
    </Card>
  );
}
