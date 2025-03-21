import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  ColumnDef,
  flexRender,
  SortingState,
  ColumnFiltersState,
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
import { ChevronDown, ChevronUp, ChevronsUpDown, Loader2 } from "lucide-react";
import type { CareerGuidanceRegistration } from "@shared/schema";
import { useState } from "react";

// Define columns for the table
const columns: ColumnDef<CareerGuidanceRegistration>[] = [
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
    cell: ({ row }) => new Date(row.original.registeredAt).toLocaleDateString(),
  },
];

export default function AdminCareerGuidance() {
  const { user } = useAuth();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  // Query to fetch career guidance registrations
  const { data: registrations, isLoading, error } = useQuery<CareerGuidanceRegistration[]>({
    queryKey: ["/api/admin/career-guidance/registrations"],
    enabled: !!user && user.role === "admin",
  });

  const table = useReactTable({
    data: registrations || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
    },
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

  return (
    <div className="container py-8">
      <div className="max-w-[95%] mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Career Guidance Registrations</h1>
          <p className="text-muted-foreground mt-1">
            View and manage student registrations for career guidance program
          </p>
        </div>

        <Card className="p-6 overflow-x-auto">
          <div className="space-y-4">
            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {table.getAllColumns().map((column) => {
                // Skip filtering for certain columns
                if (!column.getCanFilter()) return null;

                return (
                  <div key={column.id}>
                    <Input
                      placeholder={`Filter ${column.columnDef.header as string}...`}
                      value={(column.getFilterValue() as string) ?? ""}
                      onChange={(e) => column.setFilterValue(e.target.value)}
                      className="max-w-sm"
                    />
                  </div>
                );
              })}
            </div>

            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder ? null : (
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
                        )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id}>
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
          </div>
        </Card>
      </div>
    </div>
  );
}