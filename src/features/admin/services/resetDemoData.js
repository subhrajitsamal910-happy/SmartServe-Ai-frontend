import { resetCategoryImages } from "./categoryImageService";
import { resetComplaints } from "./complaintService";
import { resetDashboard } from "./dashboardService";
import { resetProfile } from "./profileService";

/** Restores all demo data. Only the admin area's own storage is touched. */
export async function resetDemoData() {
  await resetProfile();
  await resetDashboard();
  await resetComplaints();
  await resetCategoryImages();
}
