from fastapi import Depends
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.enums.role import Role
from app.exceptions.forbidden_exception import ForbiddenException

def require_authenticated_user(current_user: User = Depends(get_current_user)) -> User:
    """Dependency that ensures the user is authenticated."""
    return current_user

def require_normal_user(current_user: User = Depends(get_current_user)) -> User:
    """Dependency that ensures the user is a NORMAL_USER."""
    if current_user.role != Role.NORMAL_USER.value:
        raise ForbiddenException("Normal user privileges required.")
    return current_user

def require_super_admin(current_user: User = Depends(get_current_user)) -> User:
    """Dependency that ensures the user is a SUPER_ADMIN."""
    if current_user.role != Role.SUPER_ADMIN.value:
        raise ForbiddenException("Super admin privileges required.")
    return current_user

def require_company_admin(current_user: User = Depends(get_current_user)) -> User:
    """Dependency that ensures the user is a COMPANY_ADMIN or SUPER_ADMIN."""
    allowed_roles = [Role.SUPER_ADMIN.value, Role.COMPANY_ADMIN.value]
    if current_user.role not in allowed_roles:
        raise ForbiddenException("Company admin privileges required.")
    return current_user

def require_company_member(current_user: User = Depends(get_current_user)) -> User:
    """Dependency that ensures the user is an EMPLOYEE, COMPANY_ADMIN, or SUPER_ADMIN."""
    allowed_roles = [Role.SUPER_ADMIN.value, Role.COMPANY_ADMIN.value, Role.EMPLOYEE.value]
    if current_user.role not in allowed_roles:
        raise ForbiddenException("Company member privileges required.")
    return current_user
