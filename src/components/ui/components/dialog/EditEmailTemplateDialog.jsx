import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, TextField, Button, Divider, Stack, Chip, useTheme, useMediaQuery } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

const modules = {
    toolbar: [
        [{ header: [1, 2, false] }],
        ['bold', 'italic', 'underline'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['link'],
        [{ align: [] }],
        ['clean'],
    ],
};

const formats = [
    'header',
    'bold',
    'italic',
    'underline',
    'list',
    'bullet',
    'link',
    'align',
];

export default function EditEmailTemplateDialog({
    open,
    onClose,
    template = {
        id: 'LICENSE_EXPIRED',
        subject: 'License Expired',
        body: `Hi,

Your HRM license is expired due to non-payment of invoice. To pay now go to your account and pay. Details are as follows:

Product: ##PRODUCT##
Invoice Number: ##INVOICE_NUMBER##
Amount: ##AMOUNT##
Date Generated: ##DATE_GENERATED##
Due Date: ##DUE_DATE##`,
    },
}) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const [id, setId] = useState(template?.id || '');
    const [subject, setSubject] = useState(template?.subject || '');
    const [body, setBody] = useState(template?.body || '');

    const variables = [
        '##PRODUCT##',
        '##INVOICE_NUMBER##',
        '##AMOUNT##',
        '##DATE_GENERATED##',
        '##DUE_DATE##',
    ];

    const handleSubmit = () => {
        // console.log('Template Saved:', { id, subject, body });
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            fullScreen={isMobile}
            PaperProps={{
                sx: {
                    borderRadius: isMobile ? 0 : 2,
                    height: isMobile ? '100%' : 'auto',
                },
            }}
        >
            <DialogTitle sx={{ pb: 1, position: 'relative' }}>
                <Typography variant="h6" fontWeight={600} color="text.primary">
                    Edit Email Template
                </Typography>
                <IconButton
                    onClick={onClose}
                    sx={{
                        position: 'absolute',
                        right: 12,
                        top: 12,
                        color: 'text.secondary',
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <Divider />

            <DialogContent sx={{ pt: 3, pb: 4 }}>
                <Stack spacing={4}>
                    {/* ID Field */}
                    <Box>
                        <Typography variant="body2" fontWeight={500} color="text.secondary" gutterBottom>
                            ID: <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                        </Typography>
                        <TextField
                            fullWidth
                            size="small"
                            value={id}
                            onChange={(e) => setId(e.target.value)}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: 'var(--color-surface-muted)',
                                    '&:hover': { backgroundColor: 'var(--color-neutral-50-alt3)' },
                                },
                            }}
                        />
                    </Box>

                    {/* Subject Field */}
                    <Box>
                        <Typography variant="body2" fontWeight={500} color="text.secondary" gutterBottom>
                            Subject: <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                        </Typography>
                        <TextField
                            fullWidth
                            size="small"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: 'var(--color-surface)',
                                    border: '1px solid var(--color-border)',
                                },
                            }}
                        />
                    </Box>

                    {/* Body Editor */}
                    <Box>
                        <Typography variant="body2" fontWeight={500} color="text.secondary" gutterBottom>
                            Body: <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                        </Typography>
                        <Box
                            sx={{
                                '& .ql-container': {
                                    minHeight: 200,
                                    fontFamily: '"Open Sans", sans-serif',
                                    fontSize: 14,
                                },
                                '& .ql-editor': {
                                    minHeight: 180,
                                    lineHeight: 1.6,
                                },
                            }}
                        >
                            <ReactQuill
                                theme="snow"
                                value={body}
                                onChange={setBody}
                                modules={modules}
                                formats={formats}
                                placeholder="Write your email content here..."
                            />
                        </Box>
                    </Box>

                    {/* Variables Section */}
                    <Box>
                        <Typography variant="body2" fontWeight={500} color="text.secondary" gutterBottom>
                            VARIABLES USED:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                            {variables.map((variable) => (
                                <Chip
                                    key={variable}
                                    label={variable}
                                    size="small"
                                    sx={{
                                        backgroundColor: 'var(--color-neutral-50-alt4)',
                                        fontFamily: 'monospace',
                                        fontWeight: 600,
                                        fontSize: '0.8rem',
                                    }}
                                />
                            ))}
                        </Box>
                    </Box>

                    {/* Submit Button */}
                    <Box sx={{ display: 'flex', justifyContent: 'center', pt: 2 }}>
                        <Button
                            variant="contained"
                            onClick={handleSubmit}
                            sx={{
                                backgroundColor: 'var(--color-teal-600-alt3)',
                                color: 'var(--color-surface)',
                                px: 6,
                                py: 1.2,
                                borderRadius: 0,
                                textTransform: 'none',
                                fontWeight: 600,
                                boxShadow: 'none',
                                '&:hover': {
                                    backgroundColor: 'var(--color-teal-600)',
                                    boxShadow: '0 4px 12px var(--color-teal-alpha-30)',
                                },
                            }}
                        >
                            Submit
                        </Button>
                    </Box>
                </Stack>
            </DialogContent>
        </Dialog>
    );
}
