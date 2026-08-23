// import { Card, CardContent, Typography, Stack, Box, Avatar, Chip } from "@mui/material";
// import { PurpleTextButton } from '../../base/buttons'; // assuming this exists
// import { formatDateDMY, formatDateReadable } from "../../../../utils/dateFormat";

// export default function LeaveApplicationCard({ count = 0, list = [] }) {
//   // Use real list data passed from parent (Dashboard)
//   // Show max 2–3 items to avoid overflow
//   const displayedLeaves = list.slice(0, 3); // or Math.min(3, list.length)

//   return (
//     <Card sx={{ borderRadius: 2, boxShadow: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
//       <CardContent sx={{ flexGrow: 1, pb: 2 }}>
//         {/* Header */}
//         <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
//           <Box>
//             <Typography variant="h6" fontWeight="bold" color="var(--color-neutral-800-alt2)">
//               Leave Applications
//               {count > 0 && (
//                 <Chip
//                   label={count}
//                   size="small"
//                   color="primary"
//                   sx={{ ml: 1.5, fontWeight: 'bold' }}
//                 />
//               )}
//             </Typography>
//           </Box>

//           <PurpleTextButton to="/leave-management/leave-application" />
//         </Box>

//         {/* List of leave applications */}
//         <Stack spacing={2.5}>
//           {displayedLeaves.length > 0 ? (
//             displayedLeaves.map((app, index) => (
//               <Box
//                 key={app.leaveRequestId || index}
//                 sx={{
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'space-between',
//                   py: 1,
//                   px: 1.5,
//                   borderRadius: 1,
//                   transition: 'all 0.2s',
//                 }}
//               >
//                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
//                   <Avatar
//                     src={app.image || '/assets/images/default-avatar.png'}
//                     alt={app.name}
//                     sx={{ width: 48, height: 48 }}
//                   />
//                   <Box>
//                     <Typography variant="subtitle2" fontWeight={600}>
//                       {app.name || 'Unknown'}
//                     </Typography>
//                     <Typography variant="body2" color="text.secondary">
//                       {app.designation || '—'}
//                     </Typography>
//                   </Box>
//                 </Box>

//                 <Box sx={{ textAlign: 'right', minWidth: 100 }}>
//                   <Chip
//                     label={app.status?.toUpperCase() || 'PENDING'}
//                     size="small"
//                     color={
//                       app.status === 'approved' ? 'success' :
//                         app.status === 'rejected' ? 'error' :
//                           'warning'
//                     }
//                     variant="outlined"
//                   />
//                   <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
//                     {formatDateReadable(app.appliedAt)}
//                   </Typography>
//                 </Box>
//               </Box>
//             ))
//           ) : (
//             <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
//               <Typography variant="body1">
//                 No pending leave applications
//               </Typography>
//             </Box>
//           )}
//         </Stack>
//       </CardContent>
//     </Card>
//   );
// }

import { Card, CardContent, Typography, Stack, Box, Avatar, Chip } from "@mui/material";
import { PurpleTextButton } from '../../base/buttons'; // assuming this exists
import { formatDateDMY, formatDateReadable } from "../../../../utils/dateFormat";

export default function LeaveApplicationCard({ count = 0, list = [] }) {
  // Use real list data passed from parent (Dashboard)
  // Show max 2–3 items to avoid overflow
  const displayedLeaves = list.slice(0, 3); // or Math.min(3, list.length)

  return (
    <Card sx={{ borderRadius: 2, boxShadow: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1, pb: 2 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h6" fontWeight="bold" color="var(--color-neutral-800-alt2)">
              Leave Applications
              {count > 0 && (
                <Chip
                  label={count}
                  size="small"
                  color="primary"
                  sx={{ ml: 1.5, fontWeight: 'bold' }}
                />
              )}
            </Typography>
          </Box>

          <PurpleTextButton to="/leave-management/leave-application" />
        </Box>

        {/* List of leave applications */}
        <Stack spacing={2.5}>
          {displayedLeaves.length > 0 ? (
            displayedLeaves.map((app, index) => (
              <Box
                key={app.leaveRequestId || index}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  py: 1,
                  px: 1.5,
                  borderRadius: 1,
                  transition: 'all 0.2s',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                  <Avatar
                    src={app.image || '/assets/images/default-avatar.png'}
                    alt={app.name}
                    sx={{ width: 48, height: 48 }}
                  />
                  <Box>
                    <Typography variant="subtitle2" fontWeight={600}>
                      {app.name || 'Unknown'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {app.designation || '—'}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ textAlign: 'right', minWidth: 100 }}>
                  <Chip
                    label={app.status?.toUpperCase() || 'PENDING'}
                    size="small"
                    color={
                      app.status === 'approved' ? 'success' :
                        app.status === 'rejected' ? 'error' :
                          'warning'
                    }
                    variant="outlined"
                  />
                  <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                    {formatDateReadable(app.appliedAt)}
                  </Typography>
                </Box>
              </Box>
            ))
          ) : (
            <Box
              sx={{
                minHeight: 280,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center", // vertical center
                alignItems: "center",     // horizontal center
                textAlign: "center",
                color: "text.secondary",
                px: 2,
              }}
            >
              <Typography variant="body2" fontWeight={600}>
                No pending leave applications
              </Typography>

              <Typography variant="caption">
                Leave requests will appear here once submitted.
              </Typography>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
