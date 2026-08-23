// import { Card, CardContent, Typography, Box } from "@mui/material";
// import { LightOrangeButton } from "../../base/buttons/LightOrangeButton";
// import { useProfile } from "../../../../context/useProfile";
// import CardShimmer from "../../../common/shimmer/CardShimmer";

// export default function WelcomeCard() {
//   const { profile, loading } = useProfile();

//   const displayName =
//     profile?.firstName === "undefined undefined" ||
//     !profile?.firstName ||
//     profile?.firstName === "undefined"
//       ? "User"
//       : String(profile.firstName).split(" ")[0];

//   const displayRole =
//     profile?.role === "undefined" || !profile?.role ? "-" : profile.role;

//   if (loading && !profile) {
//     return <CardShimmer height={160} lines={3} />;
//   }

//   return (
//     <Card
//       sx={{
//         borderRadius: 1,
//         boxShadow: 1,
//         height: "100%",
//         bgcolor: "var(--color-indigo-300-alt3)",
//         color: "var(--color-surface)",
//         p: 1.5,
//       }}
//     >
//       <CardContent
//         sx={{
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "space-between",
//         }}
//       >
//         <Box>
//           <Typography variant="h5" fontWeight="bold">
//             Welcome {displayName || displayRole}!
//           </Typography>
//           <Typography variant="body2" sx={{ opacity: 0.9, mt: 1, mb: 4 }}>
//             Role: {displayRole} | Dashboard overview and quick actions.
//           </Typography>
//           <LightOrangeButton children="View Profile" to="/profile" />
//         </Box>
//         {/* <img src="/assets/icons/welcomeGirl.svg" alt="" height={160} /> */}
//       </CardContent>
//     </Card>
//   );
// }

import { Card, CardContent, Typography, Box } from "@mui/material";
import { LightOrangeButton } from "../../base/buttons/LightOrangeButton";
import { useProfile } from "../../../../context/useProfile";
import CardShimmer from "../../../common/shimmer/CardShimmer";

export default function WelcomeCard() {
  const { profile, loading } = useProfile();

  const displayName =
    profile?.firstName === "undefined undefined" ||
      !profile?.firstName ||
      profile?.firstName === "undefined"
      ? "User"
      : String(profile.firstName).split(" ")[0];

  const displayRole =
    profile?.role === "undefined" || !profile?.role ? "-" : profile.role;

  if (loading && !profile) {
    return <CardShimmer height={160} lines={3} />;
  }

  return (
    <Card
      sx={{
        borderRadius: 1,
        boxShadow: 1,
        height: "100%",
        bgcolor: "var(--color-indigo-300-alt3)",
        color: "var(--color-surface)",
        p: 1.5,
      }}
    >
      <CardContent
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight="bold">
            Welcome {displayName || displayRole}!
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9, mt: 1, mb: 4 }}>
            Role: {displayRole} | Dashboard overview and quick actions.
          </Typography>
          <LightOrangeButton children="View Profile" to="/profile" />
        </Box>
      </CardContent>
    </Card>
  );
}
