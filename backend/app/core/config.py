from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    frontend_origin: str = "http://localhost:3000"

    database_url: str = ""
    supabase_url: str = ""
    supabase_jwt_secret: str = ""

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
        # JWKS (asymmetric) needs SUPABASE_URL; legacy HS256 needs JWT secret.
        return bool(self.supabase_url or self.supabase_jwt_secret)

    @property
    def razorpay_configured(self) -> bool:
        return bool(self.razorpay_key_id and self.razorpay_key_secret)

    @property
    def google_calendar_configured(self) -> bool:
        return bool(
            self.google_calendar_id
            and (self.google_service_account_file or self.google_service_account_json)
        )


settings = Settings()
