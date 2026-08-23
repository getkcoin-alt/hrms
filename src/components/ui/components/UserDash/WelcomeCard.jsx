

// import { Card, CardContent, Typography, Box, Avatar } from "@mui/material";
// import { LightOrangeButton } from "../../base/buttons/LightOrangeButton";
// import { useProfile } from "../../../../context/useProfile";
// import CardShimmer from "../../../common/shimmer/CardShimmer";

// export default function WelcomeCard({ welcome }) {
//   const { loading } = useProfile();

//   if (loading && !welcome) {
//     return <CardShimmer height={160} lines={3} />;
//   }

//   return (
//     <Card
//       sx={{
//         borderRadius: 2,
//         boxShadow: 1,
//         height: "100%",
//         bgcolor: "var(--color-indigo-300-alt3)",
//         color: "var(--color-surface)",
//         p: 2,
//       }}
//     >
//       <CardContent>
//         <Box>
//           {/* Greeting */}
//           <Typography variant="h5" fontWeight={600}>
//             {welcome?.greetingText || "Welcome!"}
//           </Typography>

//           {/* Quote */}
//           <Typography
//             variant="body2"
//             sx={{ opacity: 0.9, mt: 1, mb: 3 }}
//           >
//             {welcome?.quote || "Have a great day!"}
//           </Typography>

//           {/* Button */}
//           <LightOrangeButton to="/personalDetails">
//             View Profile
//           </LightOrangeButton>
//         </Box>
//       </CardContent>
//     </Card>
//   );
// }
import { Card, CardContent, Typography, Box } from "@mui/material";
import { useProfile } from "../../../../context/useProfile";
import CardShimmer from "../../../common/shimmer/CardShimmer";
import AttendanceButton from "../../../common/AttendanceButton";

export default function WelcomeCard({ welcome }) {
  const { loading } = useProfile();

  if (loading && !welcome) {
    return <CardShimmer height={160} lines={3} />;
  }

  return (
    <Card
      sx={{
        borderRadius: 2,
        boxShadow: 1,
        height: "100%",
        bgcolor: "var(--color-indigo-300-alt3)",
        color: "var(--color-surface)",
        p: 2,
      }}
    >
      <CardContent>
        <Box>
          <Typography variant="h5" fontWeight={600}>
            {welcome?.greetingText || "Welcome!"}
          </Typography>
          <Typography
            variant="body2"
            sx={{ opacity: 0.9, mt: 1, mb: 3 }}
          >
            {welcome?.quote || "Have a great day!"}
          </Typography>
          <AttendanceButton />
        </Box>
      </CardContent>
    </Card>
  );
}
