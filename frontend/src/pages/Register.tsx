import { useNavigate } from "react-router-dom";
import { useCallback, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/i18n/LanguageContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { AccountType } from "@/lib/types/auth";
import {
	getPaymentDetailsFieldsForMethod,
	normalizePaymentDetails,
	PAYMENT_DETAILS_FIELDS,
	PAYMENT_METHOD_VALUES,
	paymentMethodLabels,
	type PaymentDetailsField,
	type PaymentMethodValue,
} from "@/lib/invoice";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { apiPost, ENDPOINTS } from "@/lib/api";
import { validateRegisterField, isPersona, isAzienda, type RegisterFieldErrors } from "@/lib/validation/register";
import { ChevronDown, Plus, Trash2 } from "lucide-react";

// Import markdown files as raw strings
import termsIt from "@/docs/terms_it.md?raw";
import privacyIt from "@/docs/privacy_it.md?raw";
import termsEn from "@/docs/terms_en.md?raw";
import privacyEn from "@/docs/privacy_en.md?raw";

const accountTypes: { value: AccountType; label: string }[] = [
	{ value: "privato", label: "Privato" },
	{ value: "libero_professionista", label: "Libero professionista" },
	{ value: "ditta_individuale", label: "Ditta individuale" },
	{ value: "azienda", label: "Azienda" },
	{ value: "pubblica_amministrazione", label: "Pubblica amministrazione" },
];

const requiredLabel = (label: string) => `${label} *`;

type RegisterPaymentProfileForm = {
	id: string;
	paymentMethod: PaymentMethodValue | "";
	details: Record<PaymentDetailsField, string>;
};

const createEmptyPaymentDetailsForm = (): Record<PaymentDetailsField, string> => ({
	beneficiary: "",
	financialInstitution: "",
	iban: "",
	abi: "",
	cab: "",
	bic: "",
	paymentCode: "",
	postalOfficeCode: "",
});

const createPaymentProfile = (): RegisterPaymentProfileForm => ({
	id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
	paymentMethod: "",
	details: createEmptyPaymentDetailsForm(),
});

const F = ({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) => (
	<div>
		<label className="text-sm font-medium text-foreground mb-1.5 block">{label}</label>
		{children}
		{error && <p className="mt-1 text-xs text-destructive">{error}</p>}
	</div>
);

const Register = () => {
	const { t, lang } = useLanguage();
	const navigate = useNavigate();
	const { establishSession } = useAuth();
	const { toast } = useToast();

	const [accountType, setAccountType] = useState<AccountType>("privato");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [codiceFiscale, setCodiceFiscale] = useState("");
	const [partitaIva, setPartitaIva] = useState("");
	const [phone, setPhone] = useState("");
	const [mobile, setMobile] = useState("");
	const [pec, setPec] = useState("");
	const [nationality, setNationality] = useState("IT");
	const [birthDate, setBirthDate] = useState("");
	const [birthProvince, setBirthProvince] = useState("");
	const [birthComune, setBirthComune] = useState("");
	const [companyName, setCompanyName] = useState("");
	const [residenceCountry, setResidenceCountry] = useState("IT");
	const [residenceProvince, setResidenceProvince] = useState("");
	const [residenceComune, setResidenceComune] = useState("");
	const [residenceAddress, setResidenceAddress] = useState("");
	const [residencePostal, setResidencePostal] = useState("");
	const [loading, setLoading] = useState(false);
	const [openTerms, setOpenTerms] = useState(false);
	const [openPrivacy, setOpenPrivacy] = useState(false);
	const [paymentSectionOpen, setPaymentSectionOpen] = useState(false);
	const [paymentProfiles, setPaymentProfiles] = useState<RegisterPaymentProfileForm[]>([]);

	const [touched, setTouched] = useState<Record<string, boolean>>({});
	const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});

	const paymentFieldLabel = (field: PaymentDetailsField) => {
		const labels: Record<PaymentDetailsField, string> = {
			beneficiary: t("payment.beneficiary"),
			financialInstitution: t("payment.financial_institution"),
			iban: "IBAN",
			abi: "ABI",
			cab: "CAB",
			bic: "BIC",
			paymentCode: t("payment.payment_code"),
			postalOfficeCode: t("payment.postal_office_code"),
		};
		return labels[field];
	};

	const addPaymentProfile = () => {
		setPaymentProfiles((current) => [...current, createPaymentProfile()]);
		setPaymentSectionOpen(true);
	};

	const removePaymentProfile = (profileId: string) => {
		setPaymentProfiles((current) => current.filter((profile) => profile.id !== profileId));
	};

	const updatePaymentMethod = (profileId: string, paymentMethod: PaymentMethodValue | "") => {
		setPaymentProfiles((current) =>
			current.map((profile) =>
				profile.id === profileId
					? {
						...profile,
						paymentMethod,
						details: createEmptyPaymentDetailsForm(),
					}
					: profile
			)
		);
	};

	const updatePaymentField = (profileId: string, field: PaymentDetailsField, value: string) => {
		setPaymentProfiles((current) =>
			current.map((profile) =>
				profile.id === profileId
					? {
						...profile,
						details: {
							...profile.details,
							[field]: value,
						},
					}
					: profile
			)
		);
	};

	const validateField = useCallback(
		(field: string, value: string): string | undefined => {
			return validateRegisterField(field, value, accountType, password, t);
		},
		[accountType, password, t]
	);

	const handleChange = useCallback((field: string, value: string) => {
		setTouched((prevTouched) => {
			if (prevTouched[field]) {
				const error = validateField(field, value);
				setFieldErrors((prev) => ({ ...prev, [field]: error }));
			}
			return prevTouched;
		});
	}, [validateField]);

	const handleBlur = useCallback((field: string, value: string) => {
		setTouched((prev) => ({ ...prev, [field]: true }));
		const error = validateField(field, value);
		setFieldErrors((prev) => ({ ...prev, [field]: error }));
	}, [validateField]);

	const errorFor = (field: string) =>
		touched[field] ? fieldErrors[field] : undefined;

	const inputClass = (field: string) =>
		touched[field] && fieldErrors[field]
			? "border-destructive focus-visible:ring-destructive"
			: "";

	const validateAll = (): boolean => {
		const fields: Record<string, string> = {
			email,
			password,
			confirmPassword,
			phone,
			mobile,
		};
		if (isPersona(accountType)) {
			fields.firstName = firstName;
			fields.lastName = lastName;
			fields.birthDate = birthDate;
			fields.birthProvince = birthProvince;
		}
		if (isAzienda(accountType)) {
			fields.companyName = companyName;
			fields.residenceAddress = residenceAddress;
			fields.residenceCountry = residenceCountry;
			fields.residenceProvince = residenceProvince;
			fields.residenceComune = residenceComune;
			fields.residencePostal = residencePostal;
			fields.pec = pec;
		}

		const newErrors: RegisterFieldErrors = {};
		const newTouched: Record<string, boolean> = {};
		Object.entries(fields).forEach(([field, value]) => {
			newTouched[field] = true;
			newErrors[field] = validateField(field, value);
		});
		setTouched((prev) => ({ ...prev, ...newTouched }));
		setFieldErrors((prev) => ({ ...prev, ...newErrors }));
		return !Object.values(newErrors).some(Boolean);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!validateAll()) {
			toast({
				title: t("register.error") || "Errore",
				description: t("register.errors.fixFields") || "Correggi i campi evidenziati",
				variant: "destructive",
			});
			return;
		}

		// Build registration payload
		const selectedProfiles = paymentProfiles
			.filter(
				(profile) =>
					profile.paymentMethod &&
					PAYMENT_METHOD_VALUES.includes(profile.paymentMethod as PaymentMethodValue)
			)
			.filter(
				(profile, index, all) =>
					all.findIndex((candidate) => candidate.paymentMethod === profile.paymentMethod) === index
			);
		const paymentProfilesPayload = selectedProfiles.map((profile) => {
			const normalized = normalizePaymentDetails(profile.details);
			return {
				paymentMethod: profile.paymentMethod as PaymentMethodValue,
				...PAYMENT_DETAILS_FIELDS.reduce<Record<PaymentDetailsField, string | null>>((acc, key) => {
					acc[key] = normalized[key] ?? null;
					return acc;
				}, {} as Record<PaymentDetailsField, string | null>),
			};
		});

		const payload: Record<string, unknown> = {
			accountType,
			email,
			password,
			partitaIva: accountType === "privato" ? partitaIva : null,
			phone: phone || null,
			mobile: mobile || null,
			paymentProfiles: paymentProfilesPayload,
		};

		if (isPersona(accountType)) {
			payload.firstName = firstName;
			payload.lastName = lastName;
			payload.codiceFiscale = codiceFiscale;
			payload.nationality = nationality;
			payload.birthDate = birthDate || null;
			payload.birthProvince = birthProvince || null;
			payload.birthComune = birthComune || null;
		}

		if (isAzienda(accountType)) {
			payload.companyName = companyName;
			payload.partitaIva = partitaIva;
			payload.pec = pec;
			payload.residenceCountry = residenceCountry;
			payload.residenceProvince = residenceProvince;
			payload.residenceComune = residenceComune;
			payload.residenceAddress = residenceAddress || null;
			payload.residencePostal = residencePostal || null;
		}

		setLoading(true);
		try {
			const res = await apiPost<Record<string, unknown>>(ENDPOINTS.authRegister, payload);

			// Extract token from response (supporta i formati più comuni)
			const token =
				(res?.access_token as string) ||
				(res?.token as string) ||
				(res?.accessToken as string) ||
				(res?.auth_token as string) ||
				null;

			const minimalUser = {
				name: typeof res?.name === "string" ? res.name : undefined,
				surname: typeof res?.surname === "string" ? res.surname : undefined,
				email,
				companyName: typeof res?.companyName === "string" ? res.companyName : companyName || undefined,
				partitaIva: typeof res?.partitaIva === "string" ? res.partitaIva : partitaIva || undefined,
				codiceFiscale: codiceFiscale || undefined,
				phone: phone || undefined,
				paymentProfiles: [],
			};

			if (token) {
				establishSession(token, minimalUser);
			}

			toast({
				title: t("register.success") || "Registrazione completata",
				description: token
					? "Accesso effettuato"
					: t("register.checkEmail") || "Controlla la tua email",
			});
			navigate("/dashboard");
		} catch (err: unknown) {
			const message =
				err instanceof Error ? err.message : t("register.errors.generic") || "Errore durante la registrazione";
			toast({
				title: t("register.error") || "Errore",
				description: message,
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};


	return (
		<div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
			<div className="w-full max-w-2xl">
				<div className="text-center mb-6">
					<h1 className="text-2xl font-bold">{t("register.title")}</h1>
					<p className="text-sm text-muted-foreground mt-1">{t("register.subtitle")}</p>
				</div>

				<div className="bg-card border border-border rounded-xl p-6 shadow-sm">
					<form onSubmit={handleSubmit} className="space-y-4">
						<div className="grid grid-cols-2 gap-4">

							{/* Tipo account */}
							<div className="col-span-2">
								<label className="text-sm font-medium text-foreground mb-1.5 block">{t("register.accountType")}</label>
								<Select
									value={accountType}
									onValueChange={(v) => {
										setAccountType(v as AccountType);
										setFieldErrors({});
										setTouched({});
									}}
								>
									<SelectTrigger><SelectValue /></SelectTrigger>
									<SelectContent>
										{accountTypes.map((a) => (
											<SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{/* Email */}
							<F label={requiredLabel(t("register.email"))} error={errorFor("email")}>
								<Input
									type="email"
									value={email}
									className={inputClass("email")}
									onChange={(e) => { setEmail(e.target.value); handleChange("email", e.target.value); }}
									onBlur={() => handleBlur("email", email)}
								/>
							</F>

							{/* Password */}
							<F label={requiredLabel(t("register.password"))} error={errorFor("password")}>
								<Input
									type="password"
									value={password}
									className={inputClass("password")}
									onChange={(e) => { setPassword(e.target.value); handleChange("password", e.target.value); }}
									onBlur={() => handleBlur("password", password)}
								/>
							</F>

							{/* Conferma password */}
							<F label={requiredLabel(t("register.confirmPassword"))} error={errorFor("confirmPassword")}>
								<Input
									type="password"
									value={confirmPassword}
									className={inputClass("confirmPassword")}
									onChange={(e) => { setConfirmPassword(e.target.value); handleChange("confirmPassword", e.target.value); }}
									onBlur={() => handleBlur("confirmPassword", confirmPassword)}
								/>
							</F>

							{/* Campi persona fisica */}
							{isPersona(accountType) && (
								<>
									<F label={requiredLabel(t("register.firstName"))} error={errorFor("firstName")}>
										<Input
											value={firstName}
											className={inputClass("firstName")}
											onChange={(e) => { setFirstName(e.target.value); handleChange("firstName", e.target.value); }}
											onBlur={() => handleBlur("firstName", firstName)}
										/>
									</F>

									<F label={requiredLabel(t("register.lastName"))} error={errorFor("lastName")}>
										<Input
											value={lastName}
											className={inputClass("lastName")}
											onChange={(e) => { setLastName(e.target.value); handleChange("lastName", e.target.value); }}
											onBlur={() => handleBlur("lastName", lastName)}
										/>
									</F>

									<F label={requiredLabel(t("register.codiceFiscale"))} error={errorFor("codiceFiscale")}>
										<Input
											value={codiceFiscale}
											className={inputClass("codiceFiscale")}
											onChange={(e) => { setCodiceFiscale(e.target.value.toUpperCase()); handleChange("codiceFiscale", e.target.value); }}
											onBlur={() => handleBlur("codiceFiscale", codiceFiscale)}
											placeholder="RSSMRA80A01H501U"
										/>
									</F>

									<F label={requiredLabel(t("register.nationality"))} error={errorFor("nationality")}>
										<Input
											value={nationality}
											onChange={(e) => setNationality(e.target.value.toUpperCase())}
											maxLength={2}
											placeholder="IT"
										/>
									</F>

									<F label={requiredLabel(t("register.birthDate"))} error={errorFor("birthDate")}>
										<Input
											type="date"
											value={birthDate}
											className={inputClass("birthDate")}
											onChange={(e) => { setBirthDate(e.target.value); handleChange("birthDate", e.target.value); }}
										/>
									</F>

									<F label={requiredLabel(t("register.birthProvince"))} error={errorFor("birthProvince")}>
										<Input
											value={birthProvince}
											className={inputClass("birthProvince")}
											onChange={(e) => { setBirthProvince(e.target.value.toUpperCase()); handleChange("birthProvince", e.target.value); }}
											maxLength={2}
											placeholder="RM"
										/>
									</F>

									<F label={requiredLabel(t("register.birthComune"))} error={errorFor("birthComune")}>
										<Input
											value={birthComune}
											onChange={(e) => setBirthComune(e.target.value)}
											placeholder="Roma"
											onBlur={() => handleBlur("birthComune", birthComune)}
										/>
									</F>
								</>
							)}

							{/* Campi azienda/PA */}
							{isAzienda(accountType) && (
								<>
									<div className="col-span-2">
										<F label={requiredLabel(t("register.companyName"))} error={errorFor("companyName")}>
											<Input
												value={companyName}
												className={inputClass("companyName")}
												onChange={(e) => { setCompanyName(e.target.value); handleChange("companyName", e.target.value); }}
												onBlur={() => handleBlur("companyName", companyName)}
											/>
										</F>
									</div>

									<F label={requiredLabel(t("register.partitaIva"))} error={errorFor("partitaIva")}>
										<Input
											value={partitaIva}
											className={inputClass("partitaIva")}
											placeholder="12345678901"
											onChange={(e) => { setPartitaIva(e.target.value); handleChange("partitaIva", e.target.value); }}
											onBlur={() => handleBlur("partitaIva", partitaIva)}
										/>
									</F>

									<F label={requiredLabel(t("register.pec"))} error={errorFor("pec")}>
										<Input
											value={pec}
											className={inputClass("pec")}
											onChange={(e) => { setPec(e.target.value); handleChange("pec", e.target.value); }}
											onBlur={() => handleBlur("pec", pec)}
											placeholder="amministrazione@pec.it"
										/>
									</F>

									<F label={requiredLabel(t("register.residenceCountry"))} error={errorFor("residenceCountry")}>
										<Input
											value={residenceCountry}
											onChange={(e) => setResidenceCountry(e.target.value.toUpperCase())}
											onBlur={() => handleBlur("residenceCountry", residenceCountry)}
											maxLength={2}
											placeholder="IT"
										/>
									</F>

									<F label={requiredLabel(t("register.residenceProvince"))} error={errorFor("residenceProvince")}>
										<Input
											value={residenceProvince}
											className={inputClass("residenceProvince")}
											onChange={(e) => { setResidenceProvince(e.target.value.toUpperCase()); handleChange("residenceProvince", e.target.value); }}
											maxLength={2}
											placeholder="MI"
										/>
									</F>

									<F label={requiredLabel(t("register.residenceComune"))} error={errorFor("residenceComune")}>
										<Input
											value={residenceComune}
											className={inputClass("residenceComune")}
											onChange={(e) => { setResidenceComune(e.target.value); handleChange("residenceComune", e.target.value); }}
											placeholder="Milano"
										/>
									</F>

									<div className="col-span-2">
										<F label={requiredLabel(t("register.residenceAddress"))} error={errorFor("residenceAddress")}>
											<Input
												value={residenceAddress}
												onChange={(e) => { setResidenceAddress(e.target.value); handleChange("residenceAddress", e.target.value); }}
												onBlur={() => handleBlur("residenceAddress", residenceAddress)}
												placeholder="Via Roma 1"
											/>
										</F>
									</div>

									<F label={requiredLabel(t("register.residencePostal"))} error={errorFor("residencePostal")}>
										<Input
											value={residencePostal}
											className={inputClass("residencePostal")}
											onChange={(e) => { setResidencePostal(e.target.value); handleChange("residencePostal", e.target.value); }}
											onBlur={() => handleBlur("residencePostal", residencePostal)}
											maxLength={5}
											placeholder="20100"
										/>
									</F>
								</>
							)}

							{/* Telefono */}
							<F label={t("register.phone")} error={errorFor("phone")}>
								<Input
									value={phone}
									className={inputClass("phone")}
									onChange={(e) => { setPhone(e.target.value); handleChange("phone", e.target.value); }}
									placeholder="+39 02 1234567"
								/>
							</F>

							<F label={t("register.mobile")} error={errorFor("mobile")}>
								<Input
									value={mobile}
									className={inputClass("mobile")}
									onChange={(e) => { setMobile(e.target.value); handleChange("mobile", e.target.value); }}
									placeholder="+39 333 1234567"
								/>
							</F>

						</div>

						<Collapsible open={paymentSectionOpen} onOpenChange={setPaymentSectionOpen} className="border border-border rounded-lg p-3">
							<div className="flex items-center justify-between gap-3">
								<CollapsibleTrigger className="flex items-center gap-2 text-sm font-medium">
									<ChevronDown className={`h-4 w-4 transition-transform ${paymentSectionOpen ? "rotate-180" : ""}`} />
									{t("register.payment_section_title")}
								</CollapsibleTrigger>
								<Button type="button" variant="outline" size="sm" onClick={addPaymentProfile}>
									<Plus className="h-4 w-4 mr-1" />
									{t("register.payment_add_profile")}
								</Button>
							</div>
							<CollapsibleContent className="mt-3 space-y-3">
								<p className="text-xs text-muted-foreground">{t("register.payment_section_hint")}</p>
								{paymentProfiles.length === 0 ? (
									<p className="text-xs text-muted-foreground">{t("register.payment_no_profiles")}</p>
								) : (
									paymentProfiles.map((profile, index) => {
										const selectedMethods = paymentProfiles
											.filter((item) => item.id !== profile.id && item.paymentMethod)
											.map((item) => item.paymentMethod);
										const visibleFields = getPaymentDetailsFieldsForMethod(profile.paymentMethod);
										return (
											<div key={profile.id} className="rounded-md border border-border p-3 space-y-3">
												<div className="flex items-center justify-between gap-3">
													<span className="text-sm font-medium">{t("register.payment_profile")} {index + 1}</span>
													<Button type="button" variant="ghost" size="sm" onClick={() => removePaymentProfile(profile.id)}>
														<Trash2 className="h-4 w-4 mr-1" />
														{t("common.delete")}
													</Button>
												</div>
												<div>
													<label className="text-sm font-medium text-foreground mb-1.5 block">{t("edit.payment_method")}</label>
													<Select
														value={profile.paymentMethod}
														onValueChange={(value) => updatePaymentMethod(profile.id, value as PaymentMethodValue)}
													>
														<SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
														<SelectContent>
															{PAYMENT_METHOD_VALUES.map((method) => (
																<SelectItem
																	key={method}
																	value={method}
																	disabled={selectedMethods.includes(method)}
																>
																	{method} — {paymentMethodLabels[lang][method]}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
												{visibleFields.length > 0 ? (
													<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
														{visibleFields.map((field) => (
															<div key={field}>
																<label className="text-sm font-medium text-foreground mb-1.5 block">{paymentFieldLabel(field)}</label>
																<Input
																	value={profile.details[field]}
																	onChange={(e) => updatePaymentField(profile.id, field, e.target.value)}
																	placeholder={paymentFieldLabel(field)}
																/>
															</div>
														))}
													</div>
												) : profile.paymentMethod ? (
													<p className="text-xs text-muted-foreground">{t("register.payment_no_fields_for_method")}</p>
												) : null}
											</div>
										);
									})
								)}
							</CollapsibleContent>
						</Collapsible>

						<div className="text-sm text-muted-foreground mt-2">
							<span>{t("register.termsAndPrivacyPrefix") || "Registrandoti accetti i "}</span>
							<button type="button" className="text-primary underline mx-1" onClick={() => setOpenTerms(true)}>{t("register.termsTitle")}</button>
							<span>{t("register.termsAnd") || " e "}</span>
							<button type="button" className="text-primary underline mx-1" onClick={() => setOpenPrivacy(true)}>{t("register.privacyTitle")}</button>
							<span>.</span>
						</div>

						<Button type="submit" className="w-full" disabled={loading}>
							{loading ? "..." : t("register.submit")}
						</Button>

						<div className="text-center text-sm text-muted-foreground">
							<span>{t("register.already")} </span>
							<button type="button" className="text-primary hover:underline" onClick={() => navigate("/login")}>
								{t("register.login")}
							</button>
						</div>
					</form>
				</div>

				<Dialog open={openTerms} onOpenChange={setOpenTerms}>
					<DialogContent className="w-full max-w-2xl">
						<DialogHeader><DialogTitle>{t("register.termsTitle")}</DialogTitle></DialogHeader>
						<DialogDescription>
							<div className="prose max-h-[60vh] overflow-auto whitespace-pre-wrap">{lang === "it" ? termsIt : termsEn}</div>
						</DialogDescription>
						<DialogFooter><Button onClick={() => setOpenTerms(false)}>{t("register.acceptBtn")}</Button></DialogFooter>
					</DialogContent>
				</Dialog>

				<Dialog open={openPrivacy} onOpenChange={setOpenPrivacy}>
					<DialogContent className="w-full max-w-3xl">
						<DialogHeader><DialogTitle>{t("register.privacyTitle")}</DialogTitle></DialogHeader>
						<DialogDescription>
							<div className="prose max-h-[60vh] overflow-auto whitespace-pre-wrap">{lang === "it" ? privacyIt : privacyEn}</div>
						</DialogDescription>
						<DialogFooter><Button onClick={() => setOpenPrivacy(false)}>{t("register.acceptBtn")}</Button></DialogFooter>
					</DialogContent>
				</Dialog>
			</div>
		</div>
	);
};

export default Register;
