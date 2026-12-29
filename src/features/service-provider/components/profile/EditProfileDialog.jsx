import { useId, useState } from "react";
import useForm from "../../../admin/hooks/useForm";
import { INDIAN_STATES } from "../../data/indianStates";
import { useProviderUi } from "../../hooks/useProviderSchedule";
import { updateProfile } from "../../services/providerScheduleService";
import { changedFields, EDITABLE, profileErrors } from "../../utils/profile";
import FormField from "../FormField";
import Modal, { ConfirmModal } from "../Modal";
import p from "../../styles/ProviderLayout.module.css";
import f from "../../styles/ProviderProfile.module.css";

const LOCKED = "Checked during verification, so it cannot be edited here.";
const toValues = (profile) => Object.fromEntries(EDITABLE.map((field) => [field, profile[field] ?? ""]));

/** `profile` is always the latest saved version; `base` is the version that this draft started from. */
export default function EditProfileDialog({ profile, onClose }) {
  const { showToast } = useProviderUi();
  const formId = useId();
  const [base, setBase] = useState(profile);
  const [discarding, setDiscarding] = useState(false);
  const outdated = (profile.revision ?? 0) !== (base.revision ?? 0);

  const form = useForm({
    initial: toValues(base),
    validate: (values) => profileErrors(base, values),
    onSubmit: async (values) => {
      const changes = changedFields(base, values);
      if (Object.keys(changes).length > 0) {
        updateProfile(changes, base.revision ?? 0);
        showToast("Profile updated.");
      }
      onClose();
    },
  });

  const dirty = EDITABLE.some((field) => form.values[field] !== (base[field] ?? ""));
  const close = () => (dirty && !form.submitting ? setDiscarding(true) : onClose());
  const loadLatest = () => {
    setBase(profile);
    for (const [field, value] of Object.entries(toValues(profile))) form.setValue(field, value);
  };
  /** Keeps the edited fields and takes over everything that the other tab changed besides them. */
  const keepDraft = () => {
    const mine = changedFields(base, form.values);
    setBase(profile);
    for (const [field, value] of Object.entries(toValues(profile))) if (!(field in mine)) form.setValue(field, value);
  };

  const states = [["", "Select state"], ...[...new Set([base.state, ...INDIAN_STATES])].filter(Boolean).sort().map((name) => [name, name])];

  return (
    <>
      {/* First, so that it also closes first and focus returns to the Edit button. */}
      {discarding && (
        <ConfirmModal title="Discard changes?" icon="edit" action="Discard" danger onClose={() => setDiscarding(false)} onConfirm={onClose}>
          <p>Your changes have not been saved.</p>
        </ConfirmModal>
      )}
      <Modal
        title="Edit profile"
        icon="edit"
        size="wide"
        keepOnBackdrop
        onClose={close}
        footer={
          <>
            <button type="button" className={p.secondary} onClick={close}>Cancel</button>
            <button type="submit" form={formId} className={p.primary} disabled={form.submitting || outdated}>{form.submitting ? "Saving…" : "Save Changes"}</button>
          </>
        }
      >
        {outdated && (
          <div className={`${p.note} ${f.conflict}`} role="alert">
            <p>Your profile was changed in another tab.</p>
            <div className={p.buttons}>
              <button type="button" className={p.textButton} onClick={loadLatest}>Load the latest details</button>
              {dirty && <button type="button" className={p.textButton} onClick={keepDraft}>Keep my changes</button>}
            </div>
          </div>
        )}
        <form id={formId} className={p.form} {...form.formProps}>
          <h3 className={p.wide}>Personal information</h3>
          <FormField label="Full name" autoComplete="name" wide {...form.bind("name")} />
          <FormField label="Email address" type="email" autoComplete="email" {...form.bind("email")} />
          <FormField label="Mobile number" type="tel" autoComplete="tel" {...form.bind("mobile")} />

          <h3 className={p.wide}>Business details</h3>
          <FormField label="Business name" autoComplete="organization" {...form.bind("businessName")} />
          <FormField label="Business type" autoComplete="off" {...form.bind("businessType")} />
          <FormField label="Business description (optional)" autoComplete="off" wide {...form.bind("businessDescription")} />
          <FormField label="GST number" value={base.gstMasked || "Not added"} readOnly disabled wide hint={LOCKED} />

          <h3 className={p.wide}>Address details</h3>
          <FormField label="Address" autoComplete="street-address" wide {...form.bind("address")} />
          <FormField label="City" autoComplete="address-level2" {...form.bind("city")} />
          <FormField label="State" options={states} {...form.bind("state")} />
          <FormField label="PIN code" inputMode="numeric" autoComplete="postal-code" maxLength={6} {...form.bind("pinCode")} />
        </form>
        {form.formError && <p className={p.error} role="alert">{form.formError}</p>}
      </Modal>
    </>
  );
}
