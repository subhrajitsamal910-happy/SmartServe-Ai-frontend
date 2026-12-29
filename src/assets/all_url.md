# Smart Serve AI: all page URLs

Start the project with `npm run dev`, then open any link below.

## Public

| Page | URL |
|---|---|
| Homepage | <http://localhost:4200/> |
| Choose Your Experience | <http://localhost:4200/choose-role> |
| Services | <http://localhost:4200/services> |

## Login and account

| Page | URL |
|---|---|
| Login | <http://localhost:4200/login> |
| Login as customer | <http://localhost:4200/login?role=customer> |
| Login as provider | <http://localhost:4200/login?role=provider> |
| Login as admin | <http://localhost:4200/login?role=admin> |
| Register | <http://localhost:4200/register> |
| Forgot password | <http://localhost:4200/forgot-password> |
| Reset password | <http://localhost:4200/reset-password> |
| Password reset success | <http://localhost:4200/password-reset-success> |

## Customer

| Page | URL |
|---|---|
| Dashboard | <http://localhost:4200/customer/dashboard> |
| My Profile | <http://localhost:4200/customer/profile> |
| My Bookings | <http://localhost:4200/customer/bookings> |
| My Payments | <http://localhost:4200/customer/payments> |
| My Reviews | <http://localhost:4200/customer/reviews> |
| Support | <http://localhost:4200/customer/support> |

## Provider registration

| Page | URL |
|---|---|
| Welcome | <http://localhost:4200/service-provider> |
| Step 1 | <http://localhost:4200/service-provider/register/step-1> |
| Step 2 | <http://localhost:4200/service-provider/register/step-2> |
| Step 3 | <http://localhost:4200/service-provider/register/step-3> |
| Step 4 | <http://localhost:4200/service-provider/register/step-4> |
| Step 5 (success) | <http://localhost:4200/service-provider/register/step-5> |

## Provider

| Page | URL |
|---|---|
| Dashboard | <http://localhost:4200/service-provider/dashboard> |
| My Profile | <http://localhost:4200/service-provider/profile> |
| Services | <http://localhost:4200/service-provider/services> |
| Booking Management | <http://localhost:4200/service-provider/booking-management> |
| Active Services | <http://localhost:4200/service-provider/active-services> |
| Earnings | <http://localhost:4200/service-provider/earnings> |
| Reviews | <http://localhost:4200/service-provider/reviews> |
| Notifications | <http://localhost:4200/service-provider/notifications> |
| Settings | <http://localhost:4200/service-provider/settings> |

## Admin

| Page | URL |
|---|---|
| Dashboard | <http://localhost:4200/admin/dashboard> |
| Profile | <http://localhost:4200/admin/profile> |
| Complaints | <http://localhost:4200/admin/complaints> |
| Providers | <http://localhost:4200/admin/providers> |
| Provider Verification | <http://localhost:4200/admin/provider-verification> |
| Service Categories | <http://localhost:4200/admin/service-categories> |
| Reports | <http://localhost:4200/admin/reports> |
| Payments | <http://localhost:4200/admin/payments> |

## Redirects

| Old address | Opens |
|---|---|
| `/provider/login` | `/login?role=provider` |
| `/admin/login` | `/login?role=admin` |
| `/customer/browse-services` | `/services` |
| `/service-provider/my-profile` | `/service-provider/profile` |
| `/service-provider/bookings` | `/service-provider/booking-management` |
| `/service-provider/manage-bookings` | `/service-provider/booking-management` |
| Any unknown address | `/` |
