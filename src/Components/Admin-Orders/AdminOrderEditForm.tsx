"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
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
}

export function AdminOrderEditForm({ order, role }: AdminOrderEditFormProps) {
  const canEditCustomer = canEditCustomerFields(role);
  const [name, setName] = useState(order.name);
  const [phone, setPhone] = useState(order.phone);
  const [district, setDistrict] = useState(order.district);
  const [thana, setThana] = useState(order.thana);
  const [address, setAddress] = useState(order.address);
  const [note, setNote] = useState(order.note ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const editOrder = useEditAdminOrder();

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
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.detail : "Could not update the order.");
    }
  };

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
      <CardContent>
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
              <Input
                id="edit-district"
                value={district}
                disabled={!canEditCustomer}
                onChange={(event) => setDistrict(event.currentTarget.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-thana">Thana / Upazila</Label>
              <Input
                id="edit-thana"
                value={thana}
                disabled={!canEditCustomer}
                onChange={(event) => setThana(event.currentTarget.value)}
              />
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
          <Button type="submit" disabled={editOrder.isPending}>
            {editOrder.isPending ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
