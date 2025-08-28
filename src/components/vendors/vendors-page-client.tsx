"use client";

import { useState } from "react";
import { PermissionGate } from "@/components/auth/permission-gate";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PERMISSIONS } from "@/lib/permissions";
import { Plus, Edit, Trash2, Store, Phone, Mail, MapPin } from "lucide-react";

interface Vendor {
  id: number;
  name: string;
  email: string;
  description?: string;
  address?: string;
  phone?: string;
  status: string;
  createdAt: string;
}

interface User {
  id: number;
  email: string;
  dateRegistered: string;
  role?: {
    id: number;
    name: string;
    permissions: string[];
  };
}

interface VendorsPageClientProps {
  vendors: Vendor[];
  currentUser: User;
}

export function VendorsPageClient({
  vendors: initialVendors,
  currentUser: _currentUser,
}: VendorsPageClientProps) {
  const [vendors, setVendors] = useState<Vendor[]>(initialVendors);

  const handleDelete = (vendorId: number) => {
    console.log(`Deleting vendor ${vendorId}`);
    // In real app, this would call the API
    setVendors(vendors.filter((vendor) => vendor.id !== vendorId));
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "inactive":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Vendors</h1>
          <p className="text-muted-foreground">
            Manage fuel delivery vendors (Administrator only)
          </p>
        </div>

        <PermissionGate permissions={PERMISSIONS.VENDORS_CREATE}>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add New Vendor
          </Button>
        </PermissionGate>
      </div>

      <div className="grid gap-6">
        {vendors.map((vendor) => (
          <Card key={vendor.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <Store className="h-6 w-6 text-blue-500" />
                  <div>
                    <CardTitle>{vendor.name}</CardTitle>
                    <CardDescription>{vendor.description}</CardDescription>
                  </div>
                </div>
                <div className="flex gap-2">
                  <PermissionGate permissions={PERMISSIONS.VENDORS_UPDATE}>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Edit className="h-4 w-4" />
                      Edit
                    </Button>
                  </PermissionGate>

                  <PermissionGate permissions={PERMISSIONS.VENDORS_DELETE}>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="gap-2"
                      onClick={() => handleDelete(vendor.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </PermissionGate>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm font-medium mb-1">Status</p>
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs font-medium border ${getStatusBadgeColor(
                      vendor.status
                    )}`}
                  >
                    {vendor.status}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-medium mb-1">Contact Email</p>
                  <div className="flex items-center gap-1 text-sm">
                    <Mail className="h-3 w-3 text-muted-foreground" />
                    <a
                      href={`mailto:${vendor.email}`}
                      className="text-blue-600 hover:underline"
                    >
                      {vendor.email}
                    </a>
                  </div>
                </div>

                {vendor.phone && (
                  <div>
                    <p className="text-sm font-medium mb-1">Phone</p>
                    <div className="flex items-center gap-1 text-sm">
                      <Phone className="h-3 w-3 text-muted-foreground" />
                      <a
                        href={`tel:${vendor.phone}`}
                        className="text-blue-600 hover:underline"
                      >
                        {vendor.phone}
                      </a>
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-sm font-medium mb-1">Created</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(vendor.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {vendor.address && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-1">Address</p>
                  <div className="flex items-start gap-1 text-sm">
                    <MapPin className="h-3 w-3 text-muted-foreground mt-0.5" />
                    <p className="text-muted-foreground">{vendor.address}</p>
                  </div>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-muted-foreground">
                  Vendor ID: #{vendor.id}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {vendors.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Store className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No vendors found</p>
            <p className="text-sm text-muted-foreground mt-1">
              Start by adding your first fuel delivery vendor
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
