import { useState } from "react"; import {   Box, Stack, Typography, IconButton, Alert, AlertTitle } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import AddIcon from "@mui/icons-material/Add";
import DeleteConfirmDialog from "../../components/ui/components/dialog/DeleteConfirmDialog";

import EditLanguageDialog from "../../components/ui/components/dialog/EditLanguageDialog";
import AddLanguageDialog from "../../components/ui/components/dialog/AddLanguageDialog";

export default function LanguageSettings() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [adminToEdit, setAdminToEdit] = useState(null);
  const [adminToDelete, setAdminToDelete] = useState(null);

  const mockData = [
    {
      id: "var(--color-teal-alpha-20)",
      name: "Eulalia Homenick",
      email: "eulalia@gmail.com",
      createdAt: "24 July 2024",
    },
    {
      id: "var(--color-teal-alpha-20-alt2)",
      name: "Retha Mante",
      email: "retha@gmail.com",
      createdAt: "24 July 2024",
    },
    {
      id: "var(--color-teal-alpha-20-alt3)",
      name: "Coralie Gottlieb",
      email: "coralie@gmail.com",
      createdAt: "24 July 2024",
    },
    {
      id: "var(--color-green-alpha-20)",
      name: "Sheldon Lynch",
      email: "sheldon025@gmail.com",
      createdAt: "24 July 2024",
    },
    {
      id: "var(--color-green-alpha-20-alt2)",
      name: "Rashawn Adams",
      email: "rashawan256@gmail.com",
      createdAt: "24 July 2024",
    },
  ];

  const columns = [
    { id: "id", label: "ID" },
    { id: "name", label: "Name" },
    { id: "email", label: "Email" },
    { id: "createdAt", label: "Created At" },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" spacing={1} justifyContent="center">
          <IconButton
            size="small"
            onClick={() => {
              setAdminToEdit(row);
              setOpenEdit(true);
            }}
          >
            <img
              src="/assets/icons/editIcon.svg"
              alt="Change plan"
              style={{ width: 18, height: 18 }}
            />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => {
              setAdminToDelete(row);
              setOpenDelete(true);
            }}
          >
            <img
              src="/assets/icons/deleteIcon.svg"
              alt="Change plan"
              style={{ width: 18, height: 18 }}
            />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const handleDelete = () => {
    // console.log('Deleted:', adminToDelete);
    // alert(`LanguageSettings ${adminToDelete.name} deleted!`);
    setOpenDelete(false);
    setAdminToDelete(null);
  };

  return (
    <Box>
      <Alert
        severity="warning" // warning use kar rahe hain taaki var(--color-yellow-500) theme mile
        variant="outlined" // filled ki jagah outlined → border dikhega
        icon={false} // agar icon nahi chahiye to hata sakte ho
        sx={{
          mb: 3,
          borderRadius: 1,
          border: "2px solid var(--color-amber-400)", // dark var(--color-yellow-500) border (amber-500)
          backgroundColor: "var(--color-amber-50)", // very light var(--color-yellow-500) (amber-50)
          color: "var(--color-orange-600)", // dark amber text for readability
          boxShadow: "0 2px 8px var(--color-black-alpha-8)",
          "& .MuiAlert-message": { width: "100%" },
          "& .MuiAlertTitle-root": {
            color: "var(--color-orange-600)", // title bhi dark
            fontWeight: 600,
          },
        }}
      >
        <AlertTitle>Under Development</AlertTitle>
        This page is not yet connected to the backend. Submitting the form will
        not save any changes. This is only a frontend UI preview — backend
        integration will be completed soon.
      </Alert>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600} color="text.primary">
            Language Details
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center">
          <PrimaryButton
            onClick={() => setOpenAdd(true)}
            startIcon={<AddIcon />}
          >
            Add New Language
          </PrimaryButton>
          {/* <ExportPdfButton startIcon={<img src='/assets/icons/PDF.svg' alt="PDF" />}>
            Export to PDF
          </ExportPdfButton>
          <PrimaryButton startIcon={<img src='/assets/icons/filterIcon.svg' alt="Filter" />}>
            Filter
          </PrimaryButton> */}
        </Stack>
      </Box>

      {/* Table */}
      <GlobalTable
        columns={columns}
        data={mockData}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={setRowsPerPage}
        totalCount={mockData.length}
      />

      {/* Dialogs */}
      <AddLanguageDialog open={openAdd} onClose={() => setOpenAdd(false)} />

      <EditLanguageDialog
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        admin={adminToEdit}
      />

      <DeleteConfirmDialog
        open={openDelete}
        onClose={() => setOpenDelete(false)}
        onConfirm={handleDelete}
        title="Delete LanguageSettings"
        message={`Are you sure you want to delete admin "${adminToDelete?.name}"? This action cannot be undone.`}
      />
    </Box>
  );
}
