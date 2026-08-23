import React, { useState, useEffect, useCallback, useRef } from "react";
import { Box, Grid, Typography, InputLabel, FormControl, Select, MenuItem, Button, Stack, IconButton } from "@mui/material";
import { Add } from "@mui/icons-material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import { Link } from "react-router-dom";
import DeleteConfirmDialog from "../../components/ui/components/dialog/DeleteConfirmDialog";
import { appraisalService } from "../../api";
import { employeeService } from "../../api";
import { departmentService } from "../../api";
import { designationService } from "../../api";
import useSearchFormControls from "../../hooks/useSearchFormControls";
import { formatDateReadable } from "../../utils/dateFormat";
import {
  filterActiveDepartments,
  filterActiveDesignations,
} from "../../utils/statusFilters";
import { STANDALONE_MODE } from "../../config/runtime";

export default function AppraisalPage() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState("employeeName");
  const [order, setOrder] = useState("asc");
  const [appraisals, setAppraisals] = useState([]); // initially empty
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [filters, setFilters] = useState({
    employeeUserId: "",
    departmentId: "",
    designationId: "",
  });
  const [appliedFilters, setAppliedFilters] = useState({
    employeeUserId: "",
    departmentId: "",
    designationId: "",
  });
  const searchActionRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [appraisalToDelete, setAppraisalToDelete] = useState(null);

  // Fetch departments on mount (dropdowns ke liye)
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [departmentsRes] = await Promise.all([
          departmentService.getAllDepartments(),

        ]);
        setDepartments(filterActiveDepartments(departmentsRes.data || []));

      } catch (error) {
        console.error("Error fetching initial data:", error);
      }
    };
    fetchInitialData();
  }, []);

  // Fetch designations when department changes
  useEffect(() => {
    if (filters.departmentId) {
      const fetchDesignations = async () => {
        try {
          const response = await designationService.getDesignationsByDepartment(
            filters.departmentId,
          );
          setDesignations(filterActiveDesignations(response?.data || []));
        } catch (error) {
          console.error("Error fetching designations:", error);
          setDesignations([]);
        }
      };
      fetchDesignations();
    } else {
      setDesignations([]);
    }
  }, [filters.departmentId]);

  // Fetch employess when designation changes
  useEffect(() => {
    if (!filters.designationId) {
      setEmployees([]);
      return;
    }

    const fetchEmployeesByDesignation = async () => {
      try {
        const res = await employeeService.getEmployeesByDesignation(
          filters.designationId
        );

        console.log("Employees API response:", res);

        setEmployees(res?.data || []);
      } catch (err) {
        console.error("Error fetching employees:", err);
        setEmployees([]);
      }
    };

    fetchEmployeesByDesignation();
  }, [filters.designationId]);



  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      employeeUserId: "",
    }));
  }, [filters.designationId]);

  const { canSearch, canCancel, markSearchSuccess, resetSearchLock } =
    useSearchFormControls({
      requiredValues: [
        filters.departmentId,
        filters.employeeUserId,
        filters.designationId,
      ],
      watchValues: [
        filters.departmentId,
        filters.employeeUserId,
        filters.designationId,
      ],
    });


  // Fetch appraisals only on search click
  const fetchAppraisals = useCallback(async () => {
    if (
      !STANDALONE_MODE &&
      (!appliedFilters.departmentId ||
        !appliedFilters.employeeUserId ||
        !appliedFilters.designationId)
    ) {
      return;
    }

    setLoading(true);
    try {
      const params = {
        ...appliedFilters,
        page: page + 1,
        limit: rowsPerPage,
        orderBy,
        order,
        search: searchKeyValue?.trim() || undefined,
      };
      const response = await appraisalService.getAllAppraisals(params);
      // console.log(response);
      setAppraisals(response.data || []);
      if (searchActionRef.current) {
        markSearchSuccess();
        searchActionRef.current = false;
      }
    } catch (error) {
      console.error("Error fetching appraisals:", error);
      setAppraisals([]);
      if (searchActionRef.current) {
        searchActionRef.current = false;
      }
    } finally {
      setLoading(false);
    }
  }, [
    appliedFilters,
    page,
    rowsPerPage,
    order,
    orderBy,
    searchKeyValue,
    markSearchSuccess,
  ]);

  useEffect(() => {
    fetchAppraisals();
  }, [fetchAppraisals]);

  // Handle filter change
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Reset filters and clear table
  const handleCancel = () => {
    setFilters({
      employeeUserId: "",
      departmentId: "",
      designationId: "",
    });
    setAppliedFilters({
      employeeUserId: "",
      departmentId: "",
      designationId: "",
    });
    setAppraisals([]); // clear table
    setDesignations([]); // clear designations if needed
    searchActionRef.current = false;
    resetSearchLock();
  };

  // Search handler
  const handleSearch = () => {
    if (!canSearch) return;
    setPage(0); // reset to first page
    searchActionRef.current = true;
    setAppliedFilters({ ...filters });
  };

  // Delete handler
  const handleDeleteConfirm = async () => {
    if (appraisalToDelete?.appraisalId) {
      try {
        await appraisalService.deleteAppraisal(appraisalToDelete.appraisalId);
        fetchAppraisals(); // refresh after delete
      } catch (error) {
        console.error("Error deleting appraisal:", error);
      }
    }
    setDeleteDialogOpen(false);
    setAppraisalToDelete(null);
  };

  // Table columns (same as yours)

  const columns = [
    {
      id: "id",
      label: "Sr No.",
      minWidth: 80,
      renderCell: (_, index) => index + 1,
    },
    {
      id: "employeeId",
      label: "Employee ID",
      minWidth: 150,
      render: (row) => row.userId,
    },
    {
      id: "employeeName",
      label: "Name",
      minWidth: 200,
      render: (row) => row.employeeName,
    },
    {
      id: "designation",
      label: "Designation",
      minWidth: 200,
      renderCell: (row) => row.designation?.name || "-",
    },
    {
      id: "department",
      label: "Department",
      minWidth: 180,
      renderCell: (row) => row.department?.name || "-",
    },
    {
      id: "employeeSalary",
      label: "Employee Salary",
      minWidth: 180,
      renderCell: (row) => `₹ ${row.employeeSalary?.toLocaleString() || 0}`,
    },
    {
      id: "appraisalDate",
      label: "Appraisal Date",
      minWidth: 150,
      renderCell: (row) => formatDateReadable(row.appraisalDate),
    },
    {
      id: "appraisalPercent",
      label: "Appraisal (%)",
      minWidth: 120,
      renderCell: (row) => `${row.appraisalPercentage || 0}%`,
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" spacing={1} justifyContent="center">
          <IconButton
            size="small"
            component={Link}
            to={`/appraisals/update/${row.appraisalId}`}
          >
            <img
              src="/assets/icons/editIcon.svg"
              alt="Edit"
              style={{ width: 18, height: 18 }}
            />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => {
              setAppraisalToDelete(row);
              setDeleteDialogOpen(true);
            }}
          >
            <img
              src="/assets/icons/deleteIcon.svg"
              alt="Delete"
              style={{ width: 18, height: 18 }}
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
          alignItems: "end",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600} color="text.primary">
            Appraisals Details
          </Typography>
        </Box>
        <PrimaryButton
          component={Link}
          to="/appraisals/add"
          startIcon={<Add />}
        >
          Add New Appraisal
        </PrimaryButton>
      </Box>

      {/* Filters + Search & Cancel */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Department */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Department{" "}
            <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <FormControl fullWidth size="small">
            <Select
              value={filters.departmentId}
              onChange={(e) =>
                handleFilterChange("departmentId", e.target.value)
              }
              displayEmpty
              renderValue={(selected) => {
                if (!selected) return "Select Department";
                const dept = departments.find(
                  (d) => d.departmentId === selected,
                );
                return dept
                  ? `${dept.department} (${dept.code || "-"})`
                  : selected;
              }}
            >
              <MenuItem value="" disabled>
                -- Select Department --
              </MenuItem>
              {departments.map((dept) => (
                <MenuItem key={dept.departmentId} value={dept.departmentId}>
                  {dept.department} ({dept.code || "-"})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Designation */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Designation{" "}
            <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <FormControl fullWidth size="small">
            <Select
              value={filters.designationId}
              onChange={(e) =>
                handleFilterChange("designationId", e.target.value)
              }
              disabled={!filters.departmentId}
              displayEmpty
              renderValue={(selected) => {
                if (!filters.departmentId)
                  return "Please Select Department First";
                if (!selected) return "Select Designation";
                const des = designations.find(
                  (d) => d.designationId === selected,
                );
                return des ? des.designation : selected;
              }}
            >
              <MenuItem value="" disabled>
                {filters.departmentId
                  ? "-- Select Designation --"
                  : "Please Select Department First"}
              </MenuItem>
              {designations.map((des) => (
                <MenuItem key={des.designationId} value={des.designationId}>
                  {des.designation}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Employee */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Employee{" "}
            <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <FormControl fullWidth size="small">
            <Select
              value={filters.employeeUserId}
              onChange={(e) =>
                handleFilterChange("employeeUserId", e.target.value)
              }
              disabled={!filters.designationId}
              displayEmpty
              renderValue={(selected) => {
                if (!filters.departmentId)
                  return "Please Select Department First";
                if (!selected) return "Select Employee";

                const emp = employees.find((e) => e.userId === selected);

                return emp
                  ? `${emp.firstName} ${emp.lastName || ""}`.trim()
                  : selected;
              }}
            >
              <MenuItem value="" disabled>
                {filters.departmentId
                  ? "-- Select Employee --"
                  : "Please Select Department First"}
              </MenuItem>
              {employees.map((emp) => (
                <MenuItem key={emp.userId} value={emp.userId}>
                  {emp.firstName} {emp.lastName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>





        {/* Search & Cancel Buttons */}
        <Grid
          size={{ xs: 12 }}
          sx={{ display: "flex", gap: 2, mt: 3, justifyContent: "center" }}
        >
          <PrimaryButton
            onClick={handleSearch}
            disabled={!canSearch}
            sx={{ minWidth: 120 }}
          >
            Search
          </PrimaryButton>

          <ExportPdfButton
            variant="outlined"
            color="error"
            onClick={handleCancel}
            disabled={!canCancel}
            sx={{ minWidth: 120 }}
          >
            Cancel
          </ExportPdfButton>
        </Grid>
      </Grid>

      {/* Table */}
      <Box overflow="scroll">
        {appraisals.length === 0 && !searchKeyValue?.trim() ? (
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
              style={{ maxWidth: "320px", height: "auto" }}
            />
            <Typography color="text.secondary">
              No appraisals found. Please apply filters and click Search.
            </Typography>
          </Box>
        ) : (
          <GlobalTable
            columns={columns}
            data={appraisals}
            pagination={true}
            totalCount={appraisals.length}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={setPage}
            onRowsPerPageChange={setRowsPerPage}
            onSort={(column, newOrder) => {
              setOrderBy(column);
              setOrder(newOrder);
              fetchAppraisals(); // re-fetch on sort
            }}
            orderBy={orderBy}
            order={order}
            loading={loading}
            onSearch={(value) => {
              setSearchKeyValue(value);
              setPage(0);
            }}
            searchValue={searchKeyValue}
            searchDebounceMs={700}
            disableLocalSort={true}
          />
        )}
      </Box>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this appraisal?"
      />
    </Box>
  );
}
