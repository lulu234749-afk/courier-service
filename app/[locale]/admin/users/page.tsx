"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Calendar, Trash2, Eye, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

interface UserData {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
  status: "active" | "banned" | "deleted" | "inactive";
  last_login?: string;
  total_orders?: number;
  phone?: string;
  address?: string;
  updated_at?: string;
}

interface PaginationParams {
  limit: number;
  offset: number;
}

interface FilterParams {
  status?: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showUserInfoDialog, setShowUserInfoDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [pagination, setPagination] = useState<PaginationParams>({ limit: 10, offset: 0 });
  const [filters, setFilters] = useState<FilterParams>({});
  const router = useRouter();
  const { user: currentUser, isLoading: authLoading, isAuthenticated } = useAuth();

  // Check authentication and redirect if not authenticated or not admin
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated || currentUser?.role !== "admin") {
        const locale = window.location.pathname.split('/')[1] || 'en';
        router.push(`/${locale}/login`);
      }
    }
  }, [authLoading, isAuthenticated, currentUser, router]);

  // Fetch users with pagination and filters
  useEffect(() => {
    const fetchUsers = async () => {
      if (!isAuthenticated || currentUser?.role !== "admin") return;

      try {
        setLoading(true);
        setError(null);
        
        // Build query string with pagination and filters
        const params = new URLSearchParams({
          limit: pagination.limit.toString(),
          offset: pagination.offset.toString(),
        });
        
        if (filters.status) params.append('status', filters.status);
        
        // Include credentials to send session cookies
        const response = await fetch(`/api/admin/users?${params.toString()}`, {
          credentials: 'include', // This ensures cookies are sent with the request
        });
        
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            // Redirect to login if unauthorized
            const locale = window.location.pathname.split('/')[1] || 'en';
            router.push(`/${locale}/login`);
            return;
          }
          throw new Error(`Failed to fetch users: ${response.statusText}`);
        }
        const data = await response.json();
        setUsers(data.users || []);
      } catch (err) {
        console.error("Failed to fetch users:", err);
        setError(err instanceof Error ? err.message : "An unknown error occurred");
        toast.error("Failed to load users");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [pagination, filters, isAuthenticated, currentUser, router]);

  // Debounced search handler
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({
        ...prev,
        status: searchTerm ? undefined : prev.status // Clear status filter if searching by name/email
      }));
    }, 300); // Debounce for 300ms

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    try {
      // Include credentials to send session cookies
      const response = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "DELETE",
        headers: { 
          "Content-Type": "application/json",
        },
        credentials: 'include', // This ensures cookies are sent with the request
      });

      if (response.ok) {
        setUsers(prev => prev.filter(u => u.id !== selectedUser.id));
        setShowDeleteDialog(false);
        toast.success(`User ${selectedUser.name} has been deleted`);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete user");
      }
    } catch (err) {
      console.error("Failed to delete user:", err);
      toast.error(err instanceof Error ? err.message : "Failed to delete user");
    }
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStatusFilterChange = (status: string) => {
    setFilters(prev => ({
      ...prev,
      status: prev.status === status ? undefined : status
    }));
  };

  if (authLoading || loading) {
    return (
      <div className="space-y-6 p-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Users</h1>
          <p className="text-muted-foreground">View all registered users in the system</p>
        </div>
        <div className="text-center py-10">Loading users...</div>
      </div>
    );
  }

  if (!isAuthenticated || currentUser?.role !== "admin") {
    return null; // Will be redirected by useEffect
  }

  if (error) {
    return (
      <div className="space-y-6 p-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Users</h1>
          <p className="text-muted-foreground">View all registered users in the system</p>
        </div>
        <div className="text-center py-10 text-red-500">
          Error loading users: {error}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">All Users</h1>
        <p className="text-muted-foreground">View all registered users in the system</p>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Button
            variant={filters.status === 'active' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleStatusFilterChange('active')}
          >
            Active
          </Button>
          <Button
            variant={filters.status === 'inactive' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleStatusFilterChange('inactive')}
          >
            Inactive
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredUsers.length === 0 ? (
          <div className="col-span-full text-center py-10 text-muted-foreground">
            No users found
          </div>
        ) : (
          filteredUsers.map((user) => (
            <Card key={user.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary">
                    <User className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Badge 
                      variant={
                        user.status === "banned" 
                          ? "destructive" 
                          : user.role === "admin" 
                            ? "default" 
                            : "secondary"
                      }
                    >
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </Badge>
                    {user.status === "banned" && (
                      <Badge variant="destructive" className="mt-1">Banned</Badge>
                    )}
                  </div>
                </div>
                <CardTitle className="mt-4">{user.name}</CardTitle>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                  <Mail className="h-3 w-3" />
                  {user.email}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  Joined {new Date(user.created_at).toLocaleDateString()}
                </div>
                
                {/* Action Buttons */}
                <div className="flex gap-2 mt-4">
                  <Dialog open={showUserInfoDialog} onOpenChange={setShowUserInfoDialog}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedUser(user);
                          setShowUserInfoDialog(true);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>User Information</DialogTitle>
                        <DialogDescription>
                          Detailed information for {user.name}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                          <span className="font-medium">Name:</span>
                          <span className="col-span-3">{user.name}</span>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <span className="font-medium">Email:</span>
                          <span className="col-span-3">{user.email}</span>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <span className="font-medium">Role:</span>
                          <span className="col-span-3">{user.role}</span>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <span className="font-medium">Status:</span>
                          <span className="col-span-3">
                            <Badge 
                              variant={
                                user.status === "banned" 
                                  ? "destructive" 
                                  : user.status === "active" 
                                    ? "default" 
                                    : "outline"
                              }
                            >
                              {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                            </Badge>
                          </span>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <span className="font-medium">Created:</span>
                          <span className="col-span-3">{new Date(user.created_at).toLocaleString()}</span>
                        </div>
                        {user.updated_at && (
                          <div className="grid grid-cols-4 items-center gap-4">
                            <span className="font-medium">Updated:</span>
                            <span className="col-span-3">{new Date(user.updated_at).toLocaleString()}</span>
                          </div>
                        )}
                        {user.last_login && (
                          <div className="grid grid-cols-4 items-center gap-4">
                            <span className="font-medium">Last Login:</span>
                            <span className="col-span-3">{new Date(user.last_login).toLocaleString()}</span>
                          </div>
                        )}
                        {user.total_orders !== undefined && (
                          <div className="grid grid-cols-4 items-center gap-4">
                            <span className="font-medium">Total Orders:</span>
                            <span className="col-span-3">{user.total_orders}</span>
                          </div>
                        )}
                        {user.phone && (
                          <div className="grid grid-cols-4 items-center gap-4">
                            <span className="font-medium">Phone:</span>
                            <span className="col-span-3">{user.phone}</span>
                          </div>
                        )}
                        {user.address && (
                          <div className="grid grid-cols-4 items-center gap-4">
                            <span className="font-medium">Address:</span>
                            <span className="col-span-3">{user.address}</span>
                          </div>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setSelectedUser(user);
                      setShowDeleteDialog(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center">
        <Button 
          onClick={() => setPagination(p => ({ ...p, offset: Math.max(0, p.offset - p.limit) }))}
          disabled={pagination.offset === 0}
        >
          Previous
        </Button>
        <span className="text-sm text-muted-foreground">
          Showing {Math.min(pagination.offset + 1, users.length)} - {Math.min(pagination.offset + pagination.limit, users.length)} of {users.length} users
        </span>
        <Button 
          onClick={() => setPagination(p => ({ ...p, offset: p.offset + p.limit }))}
          disabled={users.length < pagination.limit}
        >
          Next
        </Button>
      </div>

      {/* Delete User Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you absolutely sure? This action cannot be undone. This will permanently delete the user account and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteUser} className="bg-destructive hover:bg-destructive/90">
              Delete User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}