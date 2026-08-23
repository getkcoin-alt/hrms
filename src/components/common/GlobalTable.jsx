import React, { useRef, useState } from "react";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Box, useMediaQuery, useTheme, Stack, Typography, Popover, MenuItem, Checkbox, InputBase } from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import InfoIcon from "@mui/icons-material/Info";
import { MoreHoriz } from "@mui/icons-material";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import TableShimmer from "./shimmer/TableShimmer";
import ListShimmer from "./shimmer/ListShimmer";
import ShimmerBlock from "./shimmer/ShimmerBlock";

function TruncatedCell({ value }) {

  const [anchorEl, setAnchorEl] = useState(null);

  if (!value || value.length <= 30) {
    return <Typography variant="body2">{value || "-"}</Typography>;
  }

  const handlePopoverOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: 'space-between',
        gap: 0.5,
        width: "100%",
        "&:hover .info-icon": {
          opacity: 1,
        },
      }}
    >
      <Typography variant="body2">{value.substring(0, 30)}...</Typography>

      <IconButton
        size="small"
        className="info-icon"
        aria-owns={open ? "mouse-over-popover" : undefined}
        aria-haspopup="true"
        onMouseEnter={handlePopoverOpen}
        onMouseLeave={handlePopoverClose}
        sx={{
          p: 0.3,
          right: 0,
          opacity: 0,
          transition: "opacity 0.2s ease",
          "&:hover": { opacity: 1 },
        }}
      >
        <InfoIcon fontSize="small" color="primary" />
      </IconButton>

      <Popover
        id="mouse-over-popover"
        open={open}
        anchorEl={anchorEl}
        onClose={handlePopoverClose}
        disableRestoreFocus
        sx={{
          pointerEvents: "none",
        }}
        PaperProps={{
          onMouseEnter: () => setAnchorEl(anchorEl),
          onMouseLeave: handlePopoverClose,
          sx: {
            p: 1.5,
            bgcolor: "var(--color-violet-600)",
            color: "var(--color-surface)",
            borderRadius: 2,
            maxWidth: 400,
            fontSize: "0.375rem",
            boxShadow: "0 8px 25px var(--color-black-alpha-20)",
            pointerEvents: "auto",
          },
        }}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
      >
        <Typography sx={{ wordBreak: "break-all", fontWeight: 500 }}>
          {value}
        </Typography>
      </Popover>
    </Box>
  );
}

export default function GlobalTable({
  columns,
  data,
  actions = [],
  onSort,
  orderBy,
  order,
  disableLocalSort = false,
  getRowSx,

  selectable = false,
  selected = [],
  onSelectionChange,
  rowIdKey,
  onSearch,
  searchValue = "",
  searchPlaceholder = "Search...",
  searchDebounceMs = 700,
  showSearch = true,
  emptyMessage = "No records found.",
  emptySearchMessage = "No entry found for your search records.",
  loading = false,
  infiniteScroll,
}) {
  const safeColumns = React.useMemo(() => {
    if (Array.isArray(columns) && columns.length > 0) return columns;
    return [
      { id: "id", label: "ID" },
      { id: "name", label: "Name" },
    ];
  }, [columns]);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuRowIndex, setMenuRowIndex] = useState(null);
  const [searchTerm, setSearchTerm] = useState(searchValue ?? "");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(
    searchValue ?? "",
  );
  const lastExternalSearchRef = useRef(searchValue);
  const tableBodyRef = React.useRef(null);
  const bottomSentinelRef = React.useRef(null);
  const infiniteIntersectingRef = React.useRef(false);
  const infiniteNearBottomRef = React.useRef(false);
  const prevFilteredLengthRef = useRef(0);
  const query = debouncedSearchTerm.trim().toLowerCase();
  const prevQueryRef = useRef(query);

  const hasRemoteSearch = typeof onSearch === "function";

  const sortedData = React.useMemo(() => {
    if (disableLocalSort) return data;
    if (!orderBy || !order || (order !== "asc" && order !== "desc")) {
      return data;
    }
    const column = safeColumns.find((col) => col.id === orderBy);
    if (!column) return data;
    const direction = order === "asc" ? 1 : -1;
    const getValue = (row) =>
      typeof column.sortValue === "function" ? column.sortValue(row) : row[orderBy];

    return [...data].sort((a, b) => {
      const aVal = getValue(a);
      const bVal = getValue(b);

      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1 * direction;
      if (bVal == null) return -1 * direction;

      if (typeof aVal === "number" && typeof bVal === "number") {
        return (aVal - bVal) * direction;
      }

      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();
      if (aStr < bStr) return -1 * direction;
      if (aStr > bStr) return 1 * direction;
      return 0;
    });
  }, [safeColumns, data, order, orderBy, disableLocalSort]);

  const filteredData = React.useMemo(() => {
    if (hasRemoteSearch || !query) return sortedData;
    return sortedData.filter((row) =>
      safeColumns.some((column) => {
        if (column.id === "actions" || column.id === "selection") return false;
        const value = row[column.id];
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(query);
      }),
    );
  }, [safeColumns, hasRemoteSearch, query, sortedData]);

  const displayedData = filteredData;
  const currentPageRowIds = displayedData.map((row) => row[rowIdKey]);

  const selectedOnThisPage = currentPageRowIds.filter((id) =>
    selected.includes(id),
  );
  const isAllOnThisPageSelected =
    selectedOnThisPage.length === currentPageRowIds.length &&
    currentPageRowIds.length > 0;
  const isSomeOnThisPageSelected =
    selectedOnThisPage.length > 0 && !isAllOnThisPageSelected;

  const handleRowSelect = (rowId) => {
    const newSelected = selected.includes(rowId)
      ? selected.filter((id) => id !== rowId)
      : [...selected, rowId];

    onSelectionChange?.(newSelected);
  };

  const handleSelectAllCurrentPage = () => {
    let newSelected;

    if (isAllOnThisPageSelected) {
      newSelected = selected.filter((id) => !currentPageRowIds.includes(id));
    } else {
      const missingIds = currentPageRowIds.filter(
        (id) => !selected.includes(id),
      );
      newSelected = [...selected, ...missingIds];
    }

    onSelectionChange?.(newSelected);
  };

  const displayColumns = React.useMemo(
    () =>
      selectable ? [{ id: "selection", label: "" }, ...safeColumns] : safeColumns,
    [safeColumns, selectable],
  );

  const loadingColumnCount = Math.max(displayColumns.length, 3);
  const loadingRowCount = isMobile ? 5 : 8;

  const handleSort = (columnId) => {
    if (!onSort) return;
    if (orderBy !== columnId || !order) {
      onSort(columnId, "asc");
      return;
    }
    if (order === "asc") {
      onSort(columnId, "desc");
      return;
    }
    onSort(null, null);
  };

  const getSortState = (columnId) => {
    if (orderBy !== columnId) return "none";
    if (order !== "asc" && order !== "desc") return "none";
    return order;
  };

  const renderLoadingState = () => (
    <Box
      sx={{
        width: "100%",
        border: "1px solid var(--color-blue-alpha-75)",
        backgroundColor: "var(--color-surface)",
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      {showSearch && (
        <Box
          sx={{
            px: 2,
            py: 1.2,
            borderBottom: "1px solid var(--color-blue-alpha-75)",
          }}
        >
          <ShimmerBlock width={isMobile ? "100%" : 360} height={42} radius={10} />
        </Box>
      )}
      {isMobile ? (
        <Box sx={{ p: 2 }}>
          <ListShimmer items={loadingRowCount} height={124} />
        </Box>
      ) : (
        <Box sx={{ p: 2 }}>
          <TableShimmer rows={loadingRowCount} columns={loadingColumnCount} />
        </Box>
      )}
    </Box>
  );

  const getCellValue = (row, column, index) => {
    if (column.id === "actions") return null;

    if (column.renderCell) {
      return column.renderCell(row, index);
    }

    const value = row[column.id];
    if (value === null || value === undefined) return "-";

    const strValue = String(value);

    if (strValue.length > 30) {
      return <TruncatedCell value={strValue} />;
    }

    return strValue;
  };

  React.useEffect(() => {
    if (searchValue !== lastExternalSearchRef.current) {
      lastExternalSearchRef.current = searchValue;
      setSearchTerm(searchValue ?? "");
      setDebouncedSearchTerm(searchValue ?? "");
    }
  }, [searchValue]);

  React.useEffect(() => {
    const nextLength = filteredData.length;
    const prevLength = prevFilteredLengthRef.current;
    const queryChanged = prevQueryRef.current !== query;

    if (queryChanged || nextLength < prevLength) {
      if (tableBodyRef.current) {
        tableBodyRef.current.scrollTop = 0;
      }
    }

    prevFilteredLengthRef.current = nextLength;
    prevQueryRef.current = query;
  }, [filteredData.length, query]);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, searchDebounceMs);
    return () => clearTimeout(handler);
  }, [searchDebounceMs, searchTerm]);

  React.useEffect(() => {
    if (!onSearch) return;
    onSearch(debouncedSearchTerm);
  }, [debouncedSearchTerm, onSearch]);

  const infiniteEnabled =
    Boolean(infiniteScroll?.enabled) &&
    typeof infiniteScroll?.onLoadMore === "function";
  const infiniteHasMore = Boolean(infiniteScroll?.hasMore);
  const infiniteLoading = Boolean(infiniteScroll?.loading);
  const infiniteOnLoadMore = infiniteScroll?.onLoadMore;
  const infiniteThresholdPx =
    typeof infiniteScroll?.thresholdPx === "number"
      ? infiniteScroll.thresholdPx
      : 200;
  const infiniteShimmerRows =
    typeof infiniteScroll?.shimmerRows === "number"
      ? infiniteScroll.shimmerRows
      : 3;

  React.useEffect(() => {
    if (!infiniteEnabled) return;
    const root = tableBodyRef.current;
    const sentinel = bottomSentinelRef.current;
    if (!root || !sentinel) return;

    const maybeLoadMore = () => {
      if (infiniteLoading) return;
      if (!infiniteHasMore) return;
      if (typeof infiniteOnLoadMore === "function") infiniteOnLoadMore();
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const isNowIntersecting = Boolean(entry.isIntersecting);
            if (isNowIntersecting && !infiniteIntersectingRef.current) {
              infiniteIntersectingRef.current = true;
              maybeLoadMore();
              return;
            }
            if (!isNowIntersecting) {
              infiniteIntersectingRef.current = false;
            }
          });
        },
        {
          root,
          rootMargin: `${infiniteThresholdPx}px 0px`,
          threshold: 0.01,
        },
      );

      observer.observe(sentinel);
      return () => observer.disconnect();
    }

    const handleScroll = () => {
      const isNearBottom =
        root.scrollTop + root.clientHeight >=
        root.scrollHeight - infiniteThresholdPx;

      if (isNearBottom && !infiniteNearBottomRef.current) {
        infiniteNearBottomRef.current = true;
        maybeLoadMore();
        return;
      }
      if (!isNearBottom) {
        infiniteNearBottomRef.current = false;
      }
    };

    root.addEventListener("scroll", handleScroll);
    return () => root.removeEventListener("scroll", handleScroll);
  }, [
    infiniteEnabled,
    infiniteHasMore,
    infiniteLoading,
    infiniteOnLoadMore,
    infiniteThresholdPx,
  ]);

  if (loading && displayedData.length === 0) {
    return renderLoadingState();
  }

  const showEmptyState =
    !loading &&
    displayedData.length === 0 &&
    !(infiniteEnabled && infiniteLoading);
  const emptyStateText = query ? emptySearchMessage : emptyMessage;

  const handleSearchChange = (e) => {
    const value = e.target.value;

    // allow only safe characters
    const filteredValue = value.replace(
      /[^a-zA-Z0-9@._,\-\s+]/g,
      ""
    );

    setSearchTerm(filteredValue);
  };

  const SearchField = (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        px: 1.5,
        py: 0.6,
        border: "1px solid var(--color-neutral-200-alt4)",
        borderRadius: 0.5,
        backgroundColor: "var(--color-surface)",
        minWidth: { xs: "100%", sm: 400 },
      }}
    >
      <SearchIcon fontSize="small" sx={{ color: "var(--color-neutral-600-alt3)" }} />
      <InputBase
        value={searchTerm}
        onChange={handleSearchChange}
        placeholder={searchPlaceholder}
        sx={{ fontSize: "0.875rem", width: "100%" }}
        inputProps={{ "aria-label": "table search" }}
      />
    </Box>
  );

  const renderMobileCard = (row, index) => (
    <Box
      key={index}
      sx={{
        border: "1px solid var(--color-neutral-alpha-75)",
        p: 2,
        mb: 2,
        backgroundColor: "var(--color-surface)",
        overflowX: "auto",
        "&:hover": { backgroundColor: "var(--color-primary-light)" },
      }}
    >
      <Stack spacing={1}>
        {safeColumns
          .filter((col) => col.id !== "actions")
          .map((column) => {
            const rawValue = getCellValue(row, column, index);

            // if value > 200 chars → wrap allowed
            const shouldWrapValue = rawValue?.length > 200;

            return (
              <Box
                key={column.id}
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 1,
                  flexWrap: shouldWrapValue ? "wrap" : "nowrap",
                  width: "100%",
                }}
              >
                {/* LABEL */}
                <Box
                  component="span"
                  fontWeight="medium"
                  fontSize="0.875rem"
                  color="text.secondary"
                  sx={{
                    whiteSpace: "nowrap",
                    minWidth: "130px",
                    maxWidth: "100%",
                  }}
                >
                  {column.label}
                </Box>

                {/* COLON */}
                <Box
                  component="span"
                  sx={{
                    width: "fit-content",
                    whiteSpace: "nowrap",
                    ml: 0.5,
                  }}
                >
                  :
                </Box>

                {/* VALUE */}
                <Box
                  component="span"
                  sx={{
                    width: shouldWrapValue ? "100%" : "fit-content",
                    whiteSpace: shouldWrapValue ? "normal" : "nowrap",
                    wordBreak: "break-word",
                    maxWidth: "100%",
                  }}
                >
                  {rawValue}
                </Box>
              </Box>
            );
          })}

        {actions.length > 0 && (
          <Box
            sx={{ display: "flex", gap: 1, mt: 2, justifyContent: "flex-end" }}
          >
            {actions.map((action, idx) => (
              <IconButton
                key={idx}
                size="small"
                onClick={() => action.onClick(row, index)}
                color={action.color || "primary"}
                title={action.tooltip}
              >
                {action.icon}
              </IconButton>
            ))}
          </Box>
        )}
      </Stack>
    </Box>
  );

  return (
    <>
      {isMobile ? (
        <Box sx={{ p: 1 }}>
          {showSearch && <Box sx={{ mb: 1.5 }}>{SearchField}</Box>}
          <Box
            sx={{ maxHeight: "calc(100vh - 240px)", overflowY: "auto" }}
            ref={tableBodyRef}
          >
            {showEmptyState ? (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: 220,
                  px: 2,
                  py: 4,
                  textAlign: "center",
                  color: "var(--color-text-tertiary)",
                }}
              >
                <Typography variant="body2">{emptyStateText}</Typography>
              </Box>
            ) : null}
            {displayedData.map((row, rowIndex) => {
              const absoluteIndex = rowIndex;
              const extraRowSx =
                typeof getRowSx === "function" ? getRowSx(row, absoluteIndex) : null;
              return (
                <Box
                  key={row[rowIdKey] ?? rowIndex}
                  sx={{
                    border: "1px solid var(--color-neutral-alpha-75)",
                    p: 2,
                    mb: 2,
                    backgroundColor: selected.includes(row[rowIdKey])
                      ? "var(--color-primary-light)"
                      : "var(--color-surface)",
                    position: "relative",
                    overflow: "scroll",
                    "&:hover": { backgroundColor: "var(--color-blue-50-alt12)" },
                    ...(extraRowSx || {}),
                  }}
                >
                  {selectable && (
                    <Checkbox
                      checked={selected.includes(row[rowIdKey])}
                      onChange={() => handleRowSelect(row[rowIdKey])}
                      size="small"
                      sx={{ position: "absolute", top: 8, right: 8, zIndex: 1 }}
                    />
                  )}
                  {/* Mobile card content same */}
                  {renderMobileCard(row, absoluteIndex)}
                </Box>
              );
            })}
            {infiniteEnabled && infiniteLoading ? (
              <Box sx={{ mb: 2 }}>
                <Stack spacing={1.5}>
                  {Array.from({ length: infiniteShimmerRows }).map((_, idx) => (
                    <Box
                      key={`mobile-infinite-shimmer-${idx}`}
                      sx={{
                        border: "1px solid var(--color-neutral-alpha-75)",
                        p: 2,
                        backgroundColor: "var(--color-surface)",
                      }}
                    >
                      <Stack spacing={1}>
                        <ShimmerBlock height={14} radius={8} />
                        <ShimmerBlock height={12} radius={8} width="80%" />
                        <ShimmerBlock height={12} radius={8} width="60%" />
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              </Box>
            ) : null}
            {infiniteEnabled && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  py: 1.5,
                  color: "var(--color-text-tertiary)",
                  minHeight: 44,
                }}
              >
                {!infiniteLoading && !infiniteHasMore && displayedData.length > 0 ? (
                  <Typography variant="body2">No more data available</Typography>
                ) : null}
                <Box ref={bottomSentinelRef} sx={{ height: 1, width: "100%" }} />
              </Box>
            )}
          </Box>
        </Box>
      ) : (
        <Box
          sx={{
            width: "100%",
            overflow: "hidden",
            border: "1px solid var(--color-blue-alpha-75)",
            backgroundColor: "var(--color-surface)",
          }}
        >
          {showSearch && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: 2,
                py: 1.2,
                borderBottom: "1px solid var(--color-blue-alpha-75)",
                backgroundColor: "var(--color-surface)",
              }}
            >
              {SearchField}
            </Box>
          )}
          <TableContainer
            ref={tableBodyRef}
            sx={{
              maxHeight: "calc(100vh - 300px)",
              overflowY: "auto",
            }}
          >
            <Table stickyHeader size="medium">
              <TableHead>
                <TableRow>
                  {displayColumns.map((column) => (
                    <TableCell
                      key={column.id}
                      align={column.align || "left"}
                      sortDirection={
                        orderBy === column.id && (order === "asc" || order === "desc")
                          ? order
                          : false
                      }
                      sx={{
                        backgroundColor: "var(--color-primary-light) !important",
                        color: "var(--color-text-primary)",
                        position: "sticky",
                        top: 0,
                        zIndex: 10,
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                        borderRight: "1px solid var(--color-blue-50-alt2)",
                        "&:last-child": { borderRight: "none" },
                        "&:hover": column.sortable
                          ? { backgroundColor: "var(--color-primary-light)" }
                          : {},
                        transition: "background-color 0.2s",
                      }}
                    >
                      {column.id === "selection" ? (
                        <Checkbox
                          indeterminate={isSomeOnThisPageSelected}
                          checked={isAllOnThisPageSelected}
                          onChange={handleSelectAllCurrentPage}
                          size="small"
                          sx={{ color: "var(--color-black)" }}
                        />
                      ) : column.sortable ? (
                        <Box
                          onClick={() => handleSort(column.id)}
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.6,
                            cursor: "pointer",
                            userSelect: "none",
                          }}
                        >
                          <Box component="span">{column.label}</Box>
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              lineHeight: 0,
                            }}
                          >
                            <KeyboardArrowUpIcon
                              sx={{
                                fontSize: 16,
                                color:
                                  getSortState(column.id) === "asc"
                                    ? "var(--color-primary)"
                                    : "var(--color-text-tertiary)",
                                // mt: -0.2,
                              }}
                            />
                            <KeyboardArrowDownIcon
                              sx={{
                                fontSize: 16,
                                color:
                                  getSortState(column.id) === "desc"
                                    ? "var(--color-primary)"
                                    : "var(--color-text-tertiary)",
                              }}
                            />
                          </Box>
                          {getSortState(column.id) !== "none" && (
                            <Box component="span" sx={visuallyHidden}>
                              {getSortState(column.id) === "desc"
                                ? "sorted descending"
                                : "sorted ascending"}
                            </Box>
                          )}
                        </Box>
                      ) : (
                        column.label
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {showEmptyState ? (
                  <TableRow>
                    <TableCell
                      colSpan={displayColumns.length}
                      sx={{
                        py: 6,
                        textAlign: "center",
                        color: "var(--color-text-tertiary)",
                        borderBottom: 0,
                      }}
                    >
                      <Typography variant="body2">{emptyStateText}</Typography>
                    </TableCell>
                  </TableRow>
                ) : null}
                {displayedData.map((row, rowIndex) => {
                  const rowId = row[rowIdKey];
                  const absoluteIndex = rowIndex;
                  const isRowSelected = selected.includes(rowId);
                  const extraRowSx =
                    typeof getRowSx === "function" ? getRowSx(row, absoluteIndex) : null;
                  const baseRowSx = {
                    backgroundColor: isRowSelected
                      ? "var(--color-primary-light)"
                      : rowIndex % 2 === 0
                        ? "var(--color-surface)"
                        : "var(--color-surface-subtle)",
                    "&:hover": {
                      backgroundColor: isRowSelected
                        ? "var(--color-primary-light)"
                        : "var(--color-blue-50-alt12)",
                    },
                  };
                  return (
                    <TableRow
                      key={rowId ?? rowIndex}
                      sx={{ ...baseRowSx, ...(extraRowSx || {}) }}
                    >
                      {displayColumns.map((column) => (
                        <TableCell
                          key={column.id}
                          align={column.align || "left"}
                          sx={{
                            color: "var(--color-text-primary)",
                            whiteSpace: "nowrap",
                            borderRight: "1px solid var(--color-blue-alpha-75)",
                            "&:last-child": { borderRight: "none" },
                            transition: "background-color 0.2s",
                            py: 1.5,
                            position: "relative",
                          }}
                        >
                          {column.id === "selection" ? (
                            <Checkbox
                              checked={isRowSelected}
                              onChange={() => handleRowSelect(rowId)}
                              size="small"
                            />
                          ) : column.id === "actions" ? (
                            <>
                              {/* Case 1: Agar custom renderCell diya hai (jaise Approve/Reject buttons) */}
                              {column.renderCell?.(row, absoluteIndex) ||
                                /* Case 2: Agar actions array pass kiya hai → dropdown menu dikhao */
                                (actions.length > 0 && (
                                  <Box
                                    sx={{
                                      position: "relative",
                                      width: "fit-content",
                                    }}
                                  >
                                    <IconButton
                                      size="small"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setAnchorEl(e.currentTarget);
                                        setMenuRowIndex(rowIndex);
                                      }}
                                      sx={{
                                        p: 1,
                                        borderRadius: "8px",
                                        color: "var(--color-primary)",
                                        "&:hover": { bgcolor: "var(--color-indigo-50-alt5)" },
                                      }}
                                    >
                                      <MoreHoriz fontSize="small" />
                                    </IconButton>

                                    {/* Dropdown Menu */}
                                    {menuRowIndex === rowIndex && anchorEl && (
                                      <>
                                        {/* Backdrop */}
                                        <Box
                                          onClick={() => {
                                            setAnchorEl(null);
                                            setMenuRowIndex(null);
                                          }}
                                          sx={{
                                            position: "fixed",
                                            inset: 0,
                                            zIndex: 1300,
                                          }}
                                        />

                                        {/* Menu */}
                                        <Box
                                          sx={{
                                            position: "fixed",
                                            top: `${anchorEl.getBoundingClientRect().bottom + 4}px`,
                                            left: `${anchorEl.getBoundingClientRect().left}px`,
                                            transform: "translateX(-80%)", // better alignment
                                            minWidth: 180,
                                            bgcolor: "var(--color-surface)",
                                            borderRadius: "12px",
                                            border: "1px solid var(--color-blue-50-alt2)",
                                            boxShadow:
                                              "0 10px 40px var(--color-black-alpha-12)",
                                            zIndex: 1301,
                                            overflow: "hidden",
                                          }}
                                        >
                                          {actions.map((action, idx) => {
                                            const isEdit = action.tooltip
                                              ?.toLowerCase()
                                              .includes("edit");
                                            const isDelete = action.tooltip
                                              ?.toLowerCase()
                                              .includes("delete");
                                            const Icon = action.icon;

                                            return (
                                              <MenuItem
                                                key={idx}
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  action.onClick(row, absoluteIndex);
                                                  setAnchorEl(null);
                                                  setMenuRowIndex(null);
                                                }}
                                                sx={{
                                                  py: 1.5,
                                                  px: 3,
                                                  color: isDelete
                                                    ? "var(--color-red-600-alt4)"
                                                    : "inherit",
                                                  fontWeight:
                                                    isEdit || isDelete
                                                      ? 600
                                                      : 500,
                                                  "&:hover": {
                                                    bgcolor: "var(--color-indigo-50-alt6)",
                                                  },
                                                }}
                                              >
                                                {Icon && (
                                                  <Icon
                                                    sx={{
                                                      mr: 1.5,
                                                      fontSize: 18,
                                                    }}
                                                  />
                                                )}
                                                {action.tooltip}
                                              </MenuItem>
                                            );
                                          })}
                                        </Box>
                                      </>
                                    )}
                                  </Box>
                                ))}
                            </>
                          ) : (
                            getCellValue(row, column, absoluteIndex)
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })}
                {infiniteEnabled && infiniteLoading
                  ? Array.from({ length: infiniteShimmerRows }).map((_, shimmerRowIndex) => (
                    <TableRow key={`infinite-shimmer-row-${shimmerRowIndex}`}>
                      {displayColumns.map((column) => (
                        <TableCell
                          key={`infinite-shimmer-cell-${shimmerRowIndex}-${column.id}`}
                          align={column.align || "left"}
                          sx={{
                            borderRight: "1px solid var(--color-blue-alpha-75)",
                            "&:last-child": { borderRight: "none" },
                            py: 1.5,
                          }}
                        >
                          <ShimmerBlock height={16} radius={8} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                  : null}
                {infiniteEnabled && (
                  <TableRow>
                    <TableCell
                      colSpan={displayColumns.length}
                      sx={{ p: 0, borderBottom: 0 }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "flex-end",
                          py: 1.25,
                          minHeight: 44,
                          color: "var(--color-text-tertiary)",
                        }}
                      >
                        {!infiniteLoading && !infiniteHasMore && displayedData.length > 0 ? (
                          // <Typography variant="caption" fontWeight={900} sx={{ width: '100%', color: '#bdbdbd' }}>
                          //   No More Data !!
                          // </Typography>
                          ''
                        ) : null}
                        <Box ref={bottomSentinelRef} sx={{ height: 1, width: "100%" }} />
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

        </Box>
      )}
    </>
  );
}
