namespace Application.Constants;

public static class ErrorCodes
{
    public const string AuthUsernameExists = "AUTH.USERNAME_EXISTS";
    public const string AuthEmailExists = "AUTH.EMAIL_EXISTS";
    public const string AuthInvalidCredentials = "AUTH.INVALID_CREDENTIALS";
    public const string AuthInvalidRefreshToken = "AUTH.INVALID_REFRESH_TOKEN";
    public const string AuthUserNotFound = "AUTH.USER_NOT_FOUND";
    public const string AuthUnauthorized = "AUTH.UNAUTHORIZED";

    public const string ProblemNotFound = "PROBLEM.NOT_FOUND";

    public const string ChecklistNotFound = "CHECKLIST.NOT_FOUND";
    public const string ChecklistForbidden = "CHECKLIST.FORBIDDEN";
    public const string ChecklistDuplicateProblem = "CHECKLIST.DUPLICATE_PROBLEM";

    public const string HistoryNotFound = "HISTORY.NOT_FOUND";
    public const string HistoryForbidden = "HISTORY.FORBIDDEN";

    public const string ConfigJwtSecretInvalid = "CONFIG.JWT_SECRET_INVALID";
}
