import ServiceError from '../core/serviceError';

const handleDBError = (error: any) => {
  const { code = '', message } = error;

  if (code === 'P2002') {
    switch (true) {
      case message.includes('idx_site_name_unique'):
        throw ServiceError.validationFailed('A site with this name already exists');
      case message.includes('idx_user_email_unique'):
        throw ServiceError.validationFailed('There is already a user with this email address');
      default:
        throw ServiceError.validationFailed('This item already exists');
    }
  }

  if (code === 'P2025') {
    switch (true) {
      case message.includes('fk_site_responsible_id'):
        throw ServiceError.notFound('Responsible user does not exist');
      case message.includes('site'):
        throw ServiceError.notFound('No site with this id exists');
      default:
        throw ServiceError.notFound('Resource not found');
    }
  }

  if (code === 'P2003') {
    switch (true) {
      case message.includes('responsible_id'):
        throw ServiceError.conflict('This site is still linked to a user');
      default:
        throw ServiceError.conflict('There is a conflict with the foreign key');
    }
  }

  // Rethrow error because we don't know what happened
  throw error;
};

export default handleDBError;
