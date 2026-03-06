import { User } from './user';

describe('User', () => {
  it('should create an instance', () => {
    expect(new User(
      'g',
      'g',
      'g',
      'g',
      'g'
      )).toBeTruthy();
  });
});
