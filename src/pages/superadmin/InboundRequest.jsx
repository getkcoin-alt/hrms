import React, { useState } from "react";
import { Box, Typography } from "@mui/material";
import GlobalTable from "../../components/common/GlobalTable";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import { inboundService } from "../../api";
import { formatDateDMY } from "../../utils/dateFormat";

export default function InboundRequests() {
    const [searchKeyValue, setSearchKeyValue] = useState("");

    const {
        items: requests,
        loadingInitial: loading,
        loadingMore,
        hasMore,
        loadMore,
    } = useInfinitePagination({
        pageSize: 10,
        resetDeps: [searchKeyValue],
        fetchPage: async ({ page, pageSize, signal }) => {
            try {
                const res = await inboundService.getRequests(
                    {
                        page,
                        limit: pageSize,
                        search: searchKeyValue?.trim() || undefined,
                    },
                    { signal }
                );

                return {
                    items: res?.data || [], // ✅ FIX
                    total: res?.pagination?.total || 0, // ✅ FIX
                };
            } catch (err) {
                return {
                    items: [],
                    total: 0,
                    error: true,
                };
            }
        },
    });

    const columns = [
        { id: "fullName", label: "Full Name" },
        { id: "email", label: "Email" },
        { id: "phone", label: "Phone" },
        { id: "companyName", label: "Company" },
        { id: "companySize", label: "Company Size" },
        { id: "role", label: "Role" },
        {
            id: "message",
            label: "Message",
            renderCell: (row) =>
                row.message?.length > 40
                    ? row.message.slice(0, 40) + "..."
                    : row.message || "—",
        },
        {
            id: "status",
            label: "Status",
        },
        {
            id: "createdAt",
            label: "Requested At",
            renderCell: (row) => formatDateDMY(row.createdAt),
        },
    ];

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h6" fontWeight={600}>
                    Inbound Requests
                </Typography>
            </Box>

            <Box overflow="scroll">
                {loading && requests.length === 0 ? (
                    <TableShimmer rows={6} columns={8} />
                ) : requests.length === 0 ? (
                    <Box sx={{ textAlign: "center", py: 8 }}>
                        <img
                            src="/assets/images/NoData.svg"
                            alt="No data"
                            style={{ maxWidth: "320px" }}
                        />
                    </Box>
                ) : (
                    <GlobalTable
                        columns={columns}
                        data={requests}
                        loading={loading}
                        onSearch={(value) => setSearchKeyValue(value)}
                        searchValue={searchKeyValue}
                        searchDebounceMs={700}
                        infiniteScroll={{
                            enabled: true,
                            hasMore,
                            loading: loadingMore,
                            onLoadMore: loadMore,
                        }}
                    />
                )}
            </Box>
        </Box>
    );
}