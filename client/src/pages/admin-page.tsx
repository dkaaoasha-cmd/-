import { Sidebar } from "@/components/layout/Sidebar";
import { DocumentForm } from "@/components/admin/DocumentForm";
import { useDocuments, useDeleteDocument } from "@/hooks/use-documents";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Trash2, Link as LinkIcon, Menu } from "lucide-react";
import { format } from "date-fns";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function AdminPage() {
  const { data: documents, isLoading } = useDocuments();
  const deleteDocument = useDeleteDocument();

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar - Hidden on mobile */}
      <Sidebar className="hidden md:flex w-72" />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <div className="md:hidden p-4 border-b bg-white flex items-center justify-between">
          <h1 className="font-display font-bold text-primary">Admin Panel</h1>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72">
              <Sidebar className="border-none w-full" />
            </SheetContent>
          </Sheet>
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-display font-bold text-foreground">Knowledge Base</h1>
                <p className="text-muted-foreground mt-1">
                  Manage the documents used by the AI to answer student questions.
                </p>
              </div>
              <DocumentForm />
            </div>

            <Card className="border shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[300px]">Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : documents?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                          No documents found. Add some to get started.
                        </TableCell>
                      </TableRow>
                    ) : (
                      documents?.map((doc) => (
                        <TableRow key={doc.id} className="hover:bg-muted/30 transition-colors">
                          <TableCell className="font-medium">
                            {doc.title}
                            <div className="text-xs text-muted-foreground truncate max-w-[280px] mt-0.5">
                              {doc.content.substring(0, 50)}...
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="capitalize">
                              {doc.category}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {doc.sourceUrl ? (
                              <a 
                                href={doc.sourceUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-primary hover:underline flex items-center gap-1 text-sm"
                              >
                                <LinkIcon className="w-3 h-3" /> Link
                              </a>
                            ) : (
                              <span className="text-muted-foreground text-sm">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                if (confirm("Are you sure you want to delete this document?")) {
                                  deleteDocument.mutate(doc.id);
                                }
                              }}
                              disabled={deleteDocument.isPending}
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
