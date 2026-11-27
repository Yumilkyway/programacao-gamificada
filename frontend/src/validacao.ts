// Confere o formato do email antes de enviar (RF01, RNF07).
// Precisa ter algo antes do @, um domínio e uma terminação com pelo menos 2 letras (ex.: nome@exemplo.com).
// O back-end confere de novo com @IsEmail (cadastro.dto.ts).
export function emailValido(email: string) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-zA-Z]{2,}$/.test(email.trim());
}

export const MSG_EMAIL = 'Digite um email válido, como nome@exemplo.com.';
