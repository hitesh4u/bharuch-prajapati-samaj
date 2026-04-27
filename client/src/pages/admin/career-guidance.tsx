import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  ColumnDef,
  flexRender,
  SortingState,
  ColumnFiltersState,
  RowSelectionState,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  ChevronDown, 
  ChevronUp, 
  ChevronsUpDown, 
  Loader2,
  Search,
  Trash2,
  AlertTriangle,
  FileDown,
  Download,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { CareerGuidanceRegistration } from "@shared/schema";
import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminCareerGuidance() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [multipleDeleteDialogOpen, setMultipleDeleteDialogOpen] = useState(false);
  const [registrationToDelete, setRegistrationToDelete] = useState<CareerGuidanceRegistration | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const yearOptions = useMemo(() => {
    const startYear = 2025;
    const years = [];
    for (let y = currentYear; y >= startYear; y--) {
      years.push(y);
    }
    return years;
  }, [currentYear]);
  
  // Query to fetch career guidance registrations
  const { data: registrations, isLoading, error } = useQuery<CareerGuidanceRegistration[]>({
    queryKey: ["/api/admin/career-guidance/registrations", year],
    enabled: !!user && user.role === "admin",
    queryFn: async () => {
      const response = await fetch(`/api/admin/career-guidance/registrations?year=${year}`);
      if (!response.ok) {
        throw new Error("Failed to load registrations");
      }
      return response.json();
    },
  });

  const yearRegistrations = useMemo(() => {
    if (!registrations) return [];
    return registrations.filter((registration) => {
      if (!registration.registeredAt) return false;
      const createdYear = new Date(registration.registeredAt).getFullYear();
      return createdYear === year;
    });
  }, [registrations, year]);

  // Delete single registration mutation
  const { mutate: deleteSingleRegistration, isPending: isDeleting } = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest(
        "DELETE", 
        `/api/admin/career-guidance/registrations/${id}`,
        undefined
      );
      if (!response.ok) {
        throw new Error("Failed to delete registration");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/career-guidance/registrations"] });
      toast({
        title: "Registration deleted",
        description: "The registration has been successfully deleted",
      });
      setRegistrationToDelete(null);
      setDeleteDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete registration. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Delete multiple registrations mutation
  const { mutate: deleteMultipleRegistrations, isPending: isDeletingMultiple } = useMutation({
    mutationFn: async (ids: number[]) => {
      const response = await apiRequest(
        "DELETE", 
        `/api/admin/career-guidance/registrations`,
        { ids }
      );
      if (!response.ok) {
        throw new Error("Failed to delete registrations");
      }
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/career-guidance/registrations"] });
      toast({
        title: "Registrations deleted",
        description: data.message || "Selected registrations have been successfully deleted",
      });
      setRowSelection({});
      setMultipleDeleteDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete registrations. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Get selected registration IDs
  const getSelectedRowIds = () => {
    if (!yearRegistrations) return [];
    return Object.keys(rowSelection).map(index => {
      const rowIndex = parseInt(index);
      return yearRegistrations[rowIndex].id;
    });
  };

  // Handle delete confirmation
  const handleConfirmDelete = () => {
    if (registrationToDelete) {
      deleteSingleRegistration(registrationToDelete.id);
    }
  };

  // Handle multiple delete confirmation
  const handleConfirmMultipleDelete = () => {
    const selectedIds = getSelectedRowIds();
    if (selectedIds.length > 0) {
      deleteMultipleRegistrations(selectedIds);
    }
  };

  // Define columns for the table
  const columns: ColumnDef<CareerGuidanceRegistration>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getRowModel().rows.length > 0 &&
            table.getIsAllRowsSelected()
          }
          onCheckedChange={(value) => table.toggleAllRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "standard",
      header: "Standard",
    },
    {
      accessorKey: "stream",
      header: "Stream",
    },
    {
      accessorKey: "mobileNo",
      header: "Mobile No",
    },
    {
      accessorKey: "location",
      header: "Location",
    },
    {
      accessorKey: "address",
      header: "Address",
    },
    {
      accessorKey: "accompanyingMembers",
      header: "Accompanying Members",
    },
    {
      accessorKey: "higherEducationGoal",
      header: "Higher Education Goal",
    },
    {
      accessorKey: "societyOpinion",
      header: "Society Opinion",
    },
    {
      accessorKey: "registeredAt",
      header: "Registration Date",
      cell: ({ row }) => {
        const date = row.original.registeredAt;
        return date ? new Date(date).toLocaleDateString() : "";
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        return (
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => {
              setRegistrationToDelete(row.original);
              setDeleteDialogOpen(true);
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )
      }
    },
  ];

  const table = useReactTable({
    data: yearRegistrations,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      rowSelection,
    },
    enableRowSelection: true,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertDescription>
          Failed to load registrations. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  const selectedCount = Object.keys(rowSelection).length;

  // Function to export data to Excel
  const handleExportToExcel = async () => {
    if (!yearRegistrations || yearRegistrations.length === 0) {
      toast({
        title: "Nothing to export",
        description: "There are no registrations to export.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsExporting(true);
      
      // Fetch formatted data from server
      const response = await apiRequest(
        "GET",
        `/api/admin/career-guidance/registrations/export?year=${year}`,
        undefined
      );
      
      if (!response.ok) {
        throw new Error("Failed to export data");
      }
      
      const exportData = await response.json();
      
      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportData);
      
      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, "Registrations");
      
      // Generate Excel file
      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `career-guidance-registrations-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Export successful",
        description: "Career guidance registrations have been exported to Excel."
      });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="container py-8">
      <div className="max-w-[95%] mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Career Guidance Registrations</h1>
            <p className="text-muted-foreground mt-1">
              View and manage student registrations for career guidance program
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={String(year)} onValueChange={(value) => setYear(parseInt(value, 10))}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                {yearOptions.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              variant="outline"
              className="gap-2"
              onClick={handleExportToExcel}
      disabled={isExporting || yearRegistrations.length === 0}
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <FileDown className="h-4 w-4" />
                  Export to Excel
                </>
              )}
            </Button>
          </div>
        </div>

        {selectedCount > 0 && (
          <div className="flex items-center justify-between bg-amber-50 p-3 rounded-md border border-amber-200 mb-4">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={table.getIsAllRowsSelected()}
                onCheckedChange={(value) => table.toggleAllRowsSelected(!!value)}
                aria-label="Select all"
              />
              <span className="text-amber-800 font-medium">
              {selectedCount} {selectedCount === 1 ? 'item' : 'items'} selected
              </span>
            </div>
            <Button 
              variant="destructive" 
              size="sm" 
              className="gap-2"
              onClick={() => setMultipleDeleteDialogOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
              Delete Selected
            </Button>
          </div>
        )}

        <Card className="p-6 overflow-x-auto">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      <div className="flex items-center gap-2">
                        {header.isPlaceholder ? null : (
                          <>
                            {header.id !== 'select' && header.id !== 'actions' && (
                              <>
                                <Button
                                  variant="ghost"
                                  onClick={header.column.getToggleSortingHandler()}
                                  className={
                                    header.column.getCanSort()
                                      ? "cursor-pointer select-none"
                                      : ""
                                  }
                                >
                                  {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                  )}
                                  {{
                                    asc: <ChevronUp className="ml-2 h-4 w-4" />,
                                    desc: <ChevronDown className="ml-2 h-4 w-4" />,
                                  }[header.column.getIsSorted() as string] ?? (
                                    header.column.getCanSort() && (
                                      <ChevronsUpDown className="ml-2 h-4 w-4" />
                                    )
                                  )}
                                </Button>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Button variant="ghost" className="p-0 h-8 w-8">
                                      <Search className="h-4 w-4" />
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-60 p-2">
                                    <Input
                                      placeholder={`Filter ${header.column.columnDef.header as string}...`}
                                      value={(header.column.getFilterValue() as string) ?? ""}
                                      onChange={(e) => header.column.setFilterValue(e.target.value)}
                                      className="max-w-sm"
                                    />
                                  </PopoverContent>
                                </Popover>
                              </>
                            )}
                            {(header.id === 'select' || header.id === 'actions') && (
                              <>
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    No results found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </div>

      {/* Single Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Confirm Deletion
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the registration for{" "}
              <span className="font-medium">{registrationToDelete?.name}</span>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Multiple Delete Confirmation Dialog */}
      <AlertDialog open={multipleDeleteDialogOpen} onOpenChange={setMultipleDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Confirm Multiple Deletion
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedCount} selected 
              {selectedCount === 1 ? ' registration' : ' registrations'}?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingMultiple}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmMultipleDelete}
              disabled={isDeletingMultiple}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeletingMultiple ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete All"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}