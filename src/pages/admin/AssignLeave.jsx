import { useState, useEffect } from "react"; import { Box, Grid, IconButton, Stack, Typography, useMediaQuery, InputLabel, Select, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import MenuIcon from "@mui/icons-material/Menu";
import DeleteConfirmDialog from "../../components/ui/components/dialog/DeleteConfirmDialog";
import AddIcon from "@mui/icons-material/Add";
import UpdateAssignLeaveDialog from "../../components/ui/components/dialog/UpdateAssignLeaveDialog";
import AssignLeaveDialog from "../../components/ui/components/dialog/AssignLeaveDialog";
import leaveService from "../../api/services/leave.service";
import { departmentService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import { filterActiveDepartments } from "../../utils/statusFilters";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import { STANDALONE_MODE } from "../../config/runtime";

export default function AssignLeave() {
  const [departments, setDepartments] = useState([]);
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [clickSearch, setClickSearch] = useState(STANDALONE_MODE);

  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [selectedToEdit, setSelectedToEdit] = useState(null);
  const [selectedToDelete, setSelectedToDelete] = useState(null);

  const isMobile = useMediaQuery("(max-width:800px)");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedDepartment, setSelectedDepartment] = useState(
    STANDALONE_MODE ? "dep-eng" : "",
  );

  // Leave Details Dialog
  const [leaveDetailsOpen, setLeaveDetailsOpen] = useState(false);
  const [selectedLeaveDetails, setSelectedLeaveDetails] = useState(null);

  // Load departments for filter
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await departmentService.getAllDepartments();
        if (res?.success) {
          setDepartments(filterActiveDepartments(res.data || []));
        }
      } catch (err) {
        toastAPI.error(err.response.data.message);
      }
    };
    fetchDepartments();
  }, []);

  const {
    items: assignedLeaves,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
    reset: resetAssignedLeaves,
    setItems: setAssignedLeaves,
  } = useInfinitePagination({
    enabled: Boolean(selectedDepartment && clickSearch),
    pageSize: 10,
    resetDeps: [selectedDepartment, searchKeyValue, clickSearch],
    fetchPage: async ({ page, pageSize, signal }) => {
      const response = await leaveService.getAssignedLeavesPaginated(
        selectedDepartment,
        {
          page,
          limit: pageSize,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );

      if (!response?.success || !Array.isArray(response?.data)) {
        return { items: [], hasMore: false };
      }

      const flattened = response.data.map((item) => {
        const row = {
          employee: item.employee,
          total: item.total,
          used: item.used,
          remaining: item.remaining,
          year: item.year,
          leaves: item.leaves || [],
        };

        (item.leaves || []).forEach((leave) => {
          row[leave.leaveType?.toLowerCase().replace(/\s+/g, "")] =
            leave.remaining;
        });

        return row;
      });

      return {
        items: flattened,
        total: response.totalEmployees ?? response.total ?? null,
      };
    },
  });

  // Open Leave Details Dialog
  const handleLeaveDetailsClick = (row) => {
    setSelectedLeaveDetails(row || null);
    setLeaveDetailsOpen(true);
  };

  useEffect(() => {
    if (!selectedDepartment || !clickSearch) {
      setAssignedLeaves([]);
    }
  }, [clickSearch, selectedDepartment, setAssignedLeaves]);

  // Table Columns – dynamic leave types
  const columns = [
    {
      id: "srNo",
      label: "Sr. No",
      minWidth: 80,
      renderCell: (_, index) => index + 1,
    },
    {
      id: "name",
      label: "Name",
      minWidth: 200,
      renderCell: (row) => row.employee?.name || "-",
    },
    {
      id: "leaveTypes",
      label: "Leave Types",
      minWidth: 120,
      align: "center",
      renderCell: (row) => (
        <Typography
          variant="body"
          sx={{ cursor: "pointer", color: "var(--color-teal-500) !important" }}
          onClick={() => handleLeaveDetailsClick(row)}
        >
          View Details
        </Typography>
      ),
    },
    {
      id: "total",
      label: "Total Leaves",
      minWidth: 120,
      align: "center",
      renderCell: (row) => row.total || "—",
    },
    {
      id: "used",
      label: "Used",
      minWidth: 100,
      align: "center",
      renderCell: (row) => row.used || "0",
    },
    {
      id: "remaining",
      label: "Remaining",
      minWidth: 120,
      align: "center",
      renderCell: (row) => row.remaining || "—",
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" spacing={1} justifyContent="center">
          <IconButton
            size="small"
            onClick={() => {
              setSelectedToEdit(row); // ← full row object
              setOpenEdit(true);
            }}
          >
            <img
              src="/assets/icons/editIcon.svg"
              alt="Edit"
              width={18}
              height={18}
            />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => {
              setSelectedToDelete(row);
              setOpenDelete(true);
            }}
          >
            <img
              src="/assets/icons/deleteIcon.svg"
              alt="Delete"
              width={18}
              height={18}
            />
          </IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ position: "relative" }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600} color="text.primary">
            Assign Leave
          </Typography>
        </Box>

        {!isMobile ? (
          <PrimaryButton
            onClick={() => setOpenAdd(true)}
            startIcon={<AddIcon />}
          >
            Assign Leave
          </PrimaryButton>
        ) : (
          <IconButton onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <MenuIcon />
          </IconButton>
        )}
      </Box>

      {/* Mobile Add Button */}
      {isMobile && mobileMenuOpen && (
        <Box
          sx={{
            position: "absolute",
            right: 0,
            top: "10",
            width: "fit-content",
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
            sx={{ p: open ? 1 : 0, opacity: open ? 1 : 0, transition: "0.3s" }}
          >
            <PrimaryButton
              fullWidth
              onClick={() => setOpenAdd(true)}
              startIcon={<AddIcon />}
            >
              Assign Leave
            </PrimaryButton>
          </Stack>
        </Box>
      )}

      {/* Department Filter */}
      <Box mb={3}>
        <Grid container justifyContent="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Department</InputLabel>
            <Select
              fullWidth
              size="small"
              value={selectedDepartment}
              displayEmpty
              renderValue={(selected) => {
                if (!selected) {
                  return (
                    <span style={{ color: "var(--color-text-disabled)" }}>
                      -- Select Department --
                    </span>
                  );
                }
                const dept = departments.find(
                  (d) => d.departmentId === selected,
                );
                return dept ? dept.department : selected;
              }}
              onChange={(e) => setSelectedDepartment(e.target.value)}
            >
              <MenuItem value="" disabled selected>
                -- All Departments --
              </MenuItem>
              {departments.map((dept) => (
                <MenuItem key={dept.departmentId} value={dept.departmentId}>
                  {dept.department} ({dept.code || "-"})
                </MenuItem>
              ))}
            </Select>
          </Grid>
        </Grid>

        <Box sx={{ textAlign: "center", mt: 2 }}>
          <PrimaryButton
            onClick={() => setClickSearch(true)}
            disabled={!selectedDepartment}
            sx={{ mr: 2 }}
          >
            Search
          </PrimaryButton>
          <ExportPdfButton
            disabled={!selectedDepartment}
            onClick={() => {
              setSelectedDepartment("");
              setClickSearch(false);
            }}
          >
            Clear
          </ExportPdfButton>
        </Box>
      </Box>

      {/* Table */}
      <Box overflow="auto">
        {loading ? (
          <TableShimmer rows={6} columns={7} />
        ) : assignedLeaves.length === 0 && !searchKeyValue?.trim() ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "400px",
              gap: 3,
              py: 8,
              textAlign: "center",
            }}
          >
            <img
              src="/assets/images/NoData.svg"
              alt="No data"
              style={{ maxWidth: "320px" }}
            />
            <Typography variant="h6" color="text.secondary">
              No assigned leaves found
            </Typography>
          </Box>
        ) : (
          <GlobalTable
            columns={columns}
            data={assignedLeaves}
            loading={loading}
            infiniteScroll={{
              enabled: true,
              hasMore,
              loading: loadingMore,
              onLoadMore: loadMore,
            }}
            onSearch={(value) => {
              setSearchKeyValue(value);
            }}
            searchValue={searchKeyValue}
            searchDebounceMs={700}
          />
        )}
      </Box>

      {/* Dialogs */}
      <AssignLeaveDialog
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onSuccess={resetAssignedLeaves}
      />

      <UpdateAssignLeaveDialog
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        assignedLeave={selectedToEdit} // full row
        onSuccess={resetAssignedLeaves}
      />

      <DeleteConfirmDialog
        open={openDelete}
        onClose={() => setOpenDelete(false)}
        onConfirm={() => {
          // TODO: Call actual delete API if you have one
          // console.log("Delete:", selectedToDelete);
          setOpenDelete(false);
          setSelectedToDelete(null);
        }}
        title="Delete Assigned Leave"
        message={`Are you sure you want to delete assigned leave for "${selectedToDelete?.employee?.name || "this employee"}"?`}
      />

      {/* Leave Details Dialog */}
      <Dialog
        open={leaveDetailsOpen}
        onClose={() => setLeaveDetailsOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Assigned Leaves{" "}
          {selectedLeaveDetails?.employee?.name
            ? `- ${selectedLeaveDetails.employee.name}`
            : ""}
        </DialogTitle>
        <DialogContent>
          {selectedLeaveDetails?.leaves?.length ? (
            <Stack spacing={1.5}>
              {selectedLeaveDetails.leaves.map((leave) => (
                <Box
                  key={leave.leaveTypeId || leave.leaveType}
                  sx={{
                    border: "1px solid var(--color-surface-soft)",
                    borderRadius: 2,
                    p: 1.5,
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                  }}
                >
                  <Box>
                    <Typography fontWeight={600}>
                      {leave.leaveType || "Leave"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      ID: {leave.leaveTypeId || "—"}
                    </Typography>
                  </Box>
                  <Box textAlign="right">
                    <Typography variant="body2">
                      Total: {leave.total ?? "—"}
                    </Typography>
                    <Typography variant="body2">
                      Used: {leave.used ?? "—"}
                    </Typography>
                    <Typography variant="body2">
                      Remaining: {leave.remaining ?? "—"}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No leave details found for this employee.
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <ExportPdfButton onClick={() => setLeaveDetailsOpen(false)}>
            Close
          </ExportPdfButton>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
