// src/components/ui/base/Breadcrumb.jsx

import { Breadcrumbs, Link, Typography } from "@mui/material";
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { useLocation, Link as RouterLink } from 'react-router-dom';

const pathMap = {
    '/': 'Home',

    //superadmin
    '/companies': 'Companies',
    '/companies/add': 'Add Company',
    '/contact-requests': 'Contact Requests',
    '/subscription-plans': 'Subscription Plans',
    '/invoices': 'Invoices',
    '/settings': 'Settings',

    //admin
    '/employees': 'Employees',
};

export default function GlobalBreadcrumb() {
    const location = useLocation();
    const paths = location.pathname.split('/').filter(p => p);

    const breadcrumbs = [];
    breadcrumbs.push({
        label: 'Home',
        href: '/',
        isLast: location.pathname === '/',
    });

    let currentPath = '';

    paths.forEach((path, index) => {
        currentPath += `/${path}`;
        const isLast = index === paths.length - 1;

        if (currentPath === '/companies') {
            breadcrumbs.push({
                label: 'Companies',
                href: '/companies',
                isLast: false,
            });
        }
        else if (currentPath === '/language-settings') {
            breadcrumbs.push({
                label: 'Settings',
                href: '/settings/general-settings',
                isLast: false,
            });
            breadcrumbs.push({
                label: 'Language',
                href: '/settings/language-settings',
                isLast: true,
            });
        }
        else if (currentPath === '/general-settings') {
            breadcrumbs.push({
                label: 'Settings',
                href: '/settings/general-settings',
                isLast: false,
            });
            breadcrumbs.push({
                label: 'General Settings',
                href: '/settings/general-settings',
                isLast: true,
            });
        }
        //admin
        else if (currentPath === '/addEmployee') {
            breadcrumbs.push({
                label: 'Employees',
                href: '/employees',
                isLast: false,
            });
            breadcrumbs.push({
                label: 'Add Employee',
                href: '/addEmployee',
                isLast: true,
            });
        }
        else {
            const label = pathMap[currentPath] || path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, ' ');
            breadcrumbs.push({
                label,
                href: currentPath,
                isLast,
            });
        }
    });

    return (
        <Breadcrumbs
            separator={<NavigateNextIcon fontSize="small" color="var(--color-primary)" />}
            aria-label="breadcrumb"
            sx={{ mb: 1, fontSize: '0.875rem' }}
        >
            {breadcrumbs.map((crumb, index) =>
                crumb.isLast ? (
                    <Typography key={index} color="var(--color-primary)">
                        {crumb.label}
                    </Typography>
                ) : (
                    <Link
                        key={index}
                        component={RouterLink}
                        to={crumb.href}
                        underline="hover"
                        color="inherit"
                    >
                        {crumb.label}
                    </Link>
                )
            )}
        </Breadcrumbs>
    );
}
