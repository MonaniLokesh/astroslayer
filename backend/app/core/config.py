from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    frontend_origin: str = "http://localhost:3000"

    database_url: str = ""
    supabase_url: str = ""
    supabase_jwt_secret: str = ""

    @property
    def database_configured(self) -> bool:
        return bool(self.database_url)


settings = Settings()
