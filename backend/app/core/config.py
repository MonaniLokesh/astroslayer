from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    frontend_origin: str = "http://localhost:3000"
    # Public origin the browser uses for /api/v1 (usually the Next app, which rewrites to FastAPI).
    # Used for Google OAuth redirect_uri and cookie-scoped auth callbacks.
    api_public_origin: str = "http://localhost:3000"

    database_url: str = ""

    jwt_secret: str = ""
    jwt_access_ttl_minutes: int = 15
    jwt_refresh_ttl_days: int = 14
    jwt_email_ttl_hours: int = 24
    jwt_reset_ttl_hours: int = 1

    google_oauth_client_id: str = ""
    google_oauth_client_secret: str = ""

    # Prefer Resend HTTP API for verify/reset emails (email/password signup).
    resend_api_key: str = ""
    # From address used by Resend and/or SMTP (must be allowed in Resend).
    email_from: str = ""

    # Optional generic SMTP fallback (unused when RESEND_API_KEY is set).
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    smtp_use_tls: bool = True

    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""
    razorpay_webhook_secret: str = ""

    # Google Calendar (service account + shared calendar)
    google_calendar_id: str = ""
    google_service_account_file: str = ""
    google_service_account_json: str = ""
    # Optional: Workspace domain-wide delegation subject (helps Meet links)
    google_calendar_impersonate_email: str = ""

    @property
    def database_configured(self) -> bool:
        return bool(self.database_url)

    @property
    def auth_configured(self) -> bool:
        return bool(self.jwt_secret)

    @property
    def google_oauth_configured(self) -> bool:
        return bool(self.google_oauth_client_id and self.google_oauth_client_secret)

    @property
    def mail_from(self) -> str:
        return self.email_from or self.smtp_from

    @property
    def resend_configured(self) -> bool:
        return bool(self.resend_api_key and self.mail_from)

    @property
    def smtp_configured(self) -> bool:
        return bool(self.smtp_host and self.mail_from)

    @property
    def mail_configured(self) -> bool:
        return self.resend_configured or self.smtp_configured

    @property
    def razorpay_configured(self) -> bool:
        return bool(self.razorpay_key_id and self.razorpay_key_secret)

    @property
    def google_calendar_configured(self) -> bool:
        return bool(
            self.google_calendar_id
            and (self.google_service_account_file or self.google_service_account_json)
        )

    @property
    def cookie_secure(self) -> bool:
        return self.app_env != "development"


settings = Settings()
