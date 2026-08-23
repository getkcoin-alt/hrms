import { useState } from 'react'; import { Box, Typography, Stack } from "@mui/material";
import GlobalBreadcrumb from '../../components/ui/base/Breadcrumb';
import GlobalTable from '../../components/common/GlobalTable';
import DeleteConfirmDialog from '../../components/ui/components/dialog/DeleteConfirmDialog';

export default function JobApplication() {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [orderBy, setOrderBy] = useState('name');
    const [order, setOrder] = useState('asc');
    const [openDelete, setOpenDelete] = useState(false);
    const [adminToDelete, setAdminToDelete] = useState(null);

    const mockData = [
        {
            srNo: 1,
            position: "Senior Laravel Developer",
            applicantName: "Rahul Sharm",
            email: "rahul@gmail.com",
            phone: "9865898525",
            experience: 2,
            applicantResume: "in 17 days",
        },
        {
            srNo: 2,
            position: "Senior Human Resource",
            applicantName: "Rohit Agrawal",
            email: "rohit_agrawal@gmail.com",
            phone: "9865898525",
            experience: 5,
            applicantResume: "in 17 days",
        },
        {
            srNo: 3,
            position: "Fresher Human Resource",
            applicantName: "Mohit Suri",
            email: "mohit_suri@gmail.com",
            phone: "9865898525",
            experience: 4,
            applicantResume: "in 17 days",
        },
        {
            srNo: 4,
            position: "Senior Marketing",
            applicantName: "Ankit Maheswari",
            email: "ankit_maheswari@gmail.com",
            phone: "9865898525",
            experience: 3,
            applicantResume: "in 17 days",
        },
        {
            srNo: 5,
            position: "Senior Web Designer",
            applicantName: "Abhishek Singh",
            email: "abhishek@gmail.com",
            phone: "9865898525",
            experience: 2,
            applicantResume: "in 17 days",
        },
        {
            srNo: 6,
            position: "Senior Laravel Developer",
            applicantName: "Rahul Sharm",
            email: "rahul@gmail.com",
            phone: "9865898525",
            experience: 1,
            applicantResume: "in 17 days",
        },
        {
            srNo: 7,
            position: "Senior Human Resource",
            applicantName: "Rohit Agarwal",
            email: "rohit_agarwal@gmail.com",
            phone: "9865898525",
            experience: 5,
            applicantResume: "in 17 days",
        },
        {
            srNo: 8,
            position: "Fresher Human Resource",
            applicantName: "Mohit Suri",
            email: "mohit_suri@gmail.com",
            phone: "9865898525",
            experience: 3,
            applicantResume: "in 17 days",
        },
        {
            srNo: 9,
            position: "Senior Marketing",
            applicantName: "Ankit Maheswari",
            email: "ankit_maheswari@gmail.com",
            phone: "9865898525",
            experience: 4,
            applicantResume: "in 17 days",
        },
        {
            srNo: 10,
            position: "Senior Web Designer",
            applicantName: "Abhishek Singh",
            email: "abhishek@gmail.com",
            phone: "9865898525",
            experience: 2,
            applicantResume: "in 17 days",
        },
    ];

    const columns = [
        {
            id: "srNo",
            label: "Sr No.",
        },
        {
            id: "position",
            label: "Position",
        },
        {
            id: "applicantName",
            label: "Applicant name",
        },
        {
            id: "email",
            label: "Email",
        },
        {
            id: "phone",
            label: "Phone",
        },
        {
            id: "experience",
            label: "Experience",
        },
        {
            id: "applicantResume",
            label: "Applicant Resume",
            minWidth: 180,
            renderCell: (row) => (
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span>{row.applicantResume}</span>
                    <img
                        src='/assets/icons/resume.svg'
                        alt="resume"
                        style={{ width: 20, height: 20, cursor: "pointer" }}
                    />
                </div>
            ),
        },
    ];

    const handleDelete = () => {
        // console.log('Deleted:', adminToDelete);
        // alert(`Admin ${adminToDelete.name} deleted!`);
        setOpenDelete(false);
        setAdminToDelete(null);
    };

    const handleSort = (column, newOrder) => {
        setOrderBy(column);
        setOrder(newOrder);
    };

    return (
        <Box sx={{ position: "relative" }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', mb: 3 }}>
                <Box>
                    {/* <GlobalBreadcrumb /> */}
                    <Typography variant="h6" fontWeight={600} color="text.primary">
                        Job Application Details
                    </Typography>
                </Box>
                
            </Box>

            <Box overflow='scroll'>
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

            <DeleteConfirmDialog
                open={openDelete}
                onClose={() => setOpenDelete(false)}
                onConfirm={handleDelete}
                title="Delete Admin"
                message={`Are you sure you want to delete admin "${adminToDelete?.name}"? This action cannot be undone.`}
            />


        </Box>
    );
}
