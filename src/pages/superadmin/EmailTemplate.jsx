import React, { useState } from "react";
import { Alert, AlertTitle, Box, Collapse, IconButton, Stack, Typography, useMediaQuery } from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ActiveButton,
  DeActiveButton,
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";

import { Link } from "react-router-dom";
import DeleteConfirmDialog from "../../components/ui/components/dialog/DeleteConfirmDialog";
import AddIcon from "@mui/icons-material/Add";
import EditEmailTemplateDialog from "../../components/ui/components/dialog/EditEmailTemplateDialog";

export default function EmailTemplatesPage() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const isMobile = useMediaQuery("(max-width:800px)");
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [emailTemplateToEdit, setEmailTemplateToEdit] = useState(null);
  const [emailTemplateToDelete, setEmailTemplateToDelete] = useState(null);

  const mockData = [
    {
      id: 1,
      emailTitle: "License_Expired",
      subject: "License Expired",
      text: `
Hi,

Your HRM license is expired due to non-payment of invoice. To pay now go to your
account and pay. Details are as follows:

Product: ##PRODUCT##
Invoice Number: ##INVOICE_NUMBER##
Amount: ##AMOUNT##
Date Generated: ##DATE_GENERATED##
Due Date: ##DUE_DATE##
    `,
    },
    {
      id: 2,
      emailTitle: "License_Expired",
      subject: "License Expired",
      text: `
Hi,

Your HRM license is expired due to non-payment of invoice. To pay now go to your
account and pay. Details are as follows:

Product: ##PRODUCT##
Invoice Number: ##INVOICE_NUMBER##
Amount: ##AMOUNT##
Date Generated: ##DATE_GENERATED##
Due Date: ##DUE_DATE##
    `,
    },
    {
      id: 3,
      emailTitle: "License_Expired",
      subject: "License Expired",
      text: `
Hi,

Your HRM license is expired due to non-payment of invoice. To pay now go to your
account and pay. Details are as follows:

Product: ##PRODUCT##
Invoice Number: ##INVOICE_NUMBER##
Amount: ##AMOUNT##
Date Generated: ##DATE_GENERATED##
Due Date: ##DUE_DATE##
    `,
    },
    {
      id: 4,
      emailTitle: "License_Expired",
      subject: "License Expired",
      text: `
Hi,

Your HRM license is expired due to non-payment of invoice. To pay now go to your
account and pay. Details are as follows:

Product: ##PRODUCT##
Invoice Number: ##INVOICE_NUMBER##
Amount: ##AMOUNT##
Date Generated: ##DATE_GENERATED##
Due Date: ##DUE_DATE##
    `,
    },
  ];

  const columns = [
    {
      id: "emailTitle",
      label: "Email Title",
    },
    {
      id: "subject",
      label: "Subject",
    },
    {
      id: "text",
      label: "Text",
      renderCell: (params) => (
        <div style={{ whiteSpace: "pre-line" }}>{params.text}</div>
      ),
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: () => (
        <Stack direction="row" spacing={1} justifyContent="center">
          <IconButton
            size="small"
            onClick={(row) => {
              setEmailTemplateToEdit(row);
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
              setEmailTemplateToDelete();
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

  const handleSort = (column, newOrder) => {
    setOrderBy(column);
    setOrder(newOrder);
  };

  const handleDeleteConfirm = () => {
    if (emailTemplateToDelete) {
      // console.log('Deleting emailTemplate:', emailTemplateToDelete.emailTemplateName);
      // alert(`Deleted ${emailTemplateToDelete.emailTemplateName}`);
    }

    setOpenDelete(false);
    setEmailTemplateToDelete(null);
  };

  const handleDeleteCancel = () => {
    setOpenDelete(false);
    setEmailTemplateToDelete(null);
  };

  return (
    <Box sx={{ position: "relative" }}>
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
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600} color="text.primary">
            Email Templates
          </Typography>
        </Box>
      </Box>

      {isMobile && (
        <Box
          sx={{
            position: "absolute",
            right: 0,
            top: "20",
            width: "220px",
            overflow: "hidden",
            borderRadius: "10px",
            boxShadow: "0 4px 12px var(--color-black-alpha-30)",
            background: "var(--color-surface)",
            transition: "max-height 0.3s ease",
            maxHeight: open ? "300px" : "0px",
            zIndex: 30,
          }}
        >
          <Stack
            spacing={1.5}
            sx={{ p: open ? 2 : 0, opacity: open ? 1 : 0, transition: "0.3s" }}
          >
            <PrimaryButton
              component={Link}
              to="/addemailTemplate"
              prefetch={false}
              startIcon={
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <AddIcon />
                </Box>
              }
            >
              Add New EmailTemplate
            </PrimaryButton>

            <ExportPdfButton
              startIcon={
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <img src="/assets/icons/PDF.svg" alt="" />
                </Box>
              }
            >
              Export to PDF
            </ExportPdfButton>

            {/* <PrimaryButton
                            startIcon={
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <img src='/assets/icons/filterIcon.svg' alt="" />
                                </Box>
                            }
                        >
                            Filter
                        </PrimaryButton> */}
          </Stack>
        </Box>
      )}

      <Box overflow="scroll">
        <GlobalTable
          columns={columns}
          data={mockData}
          pagination={true}
          totalCount={mockData.length}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={setPage}
          onRowsPerPageChange={setRowsPerPage}
          onSort={handleSort}
          orderBy={orderBy}
          order={order}
        />
      </Box>

      {/* Edit EmailTemplate Canvas */}
      <EditEmailTemplateDialog
        open={openEdit}
        onClose={() => {
          setOpenEdit(false);
          setEmailTemplateToEdit(null);
        }}
        template={emailTemplateToEdit}
      />

      {/* Delete EmailTemplate Dialog */}
      <DeleteConfirmDialog
        open={openDelete}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        message="Are you sure. You want to delete this EmailTemplate?"
      />
    </Box>
  );
}
