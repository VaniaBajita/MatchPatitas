# MatchPatitas: diagramas de flujo de la PWA

Código Mermaid de los seis flujos y del mapa general. Se ve como diagrama en GitHub, GitLab, Notion, Obsidian o en https://mermaid.live (pega un bloque y se dibuja). En draw.io también se puede importar desde *Organizar > Insertar > Avanzado > Mermaid*.

## Leyenda

| Color | Quién actúa |
|---|---|
| `#D9702A` | Adoptante o usuario |
| `#2F7D4F` | MatchPatitas (plataforma, IA y equipo) |
| `#2F6CA8` | Albergue o rescatista |
| `#7A4FB0` | Veterinario aliado |

| Forma | Significado |
|---|---|
| Óvalo oscuro | Inicio o fin |
| Rombo | Decisión |
| Redondeado | Acción de una persona |
| Rectángulo | Proceso del sistema o de la IA |
| Paralelogramo | Mensaje o notificación |
| Hexágono | Ir a otro flujo |
| Nota amarilla punteada | Criterio de calidad y experiencia |

## Mapa general de la PWA MatchPatitas

Cómo se conectan los seis flujos. Cada hexágono de los demás diagramas lleva a uno de estos bloques.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 230, "curve": "basis"}}}%%
flowchart TD
    m1(["Llega desde TikTok, Instagram, Facebook, un albergue aliado o un QR"]):::term
    m2["Portada de la PWA (se puede instalar en el celular)"]:::sis
    m3{{"Flujo 1. Descubrimiento, test y match"}}:::link
    m4{{"Flujo 2. Postulación, entrevista y entrega"}}:::link
    m5{{"Flujo 3. Seguimiento de 90 días y devolución asistida"}}:::link
    m6{{"Flujo 4. Albergue o rescatista"}}:::link
    m7{{"Flujo 5. Telemedicina veterinaria 24/7"}}:::link
    m8{{"Flujo 6. Pagos y Plan MatchPatitas"}}:::link
    m1 --> m2
    m2 -->|"Adoptar"| m3
    m2 -->|"Teleconsulta"| m7
    m2 -->|"Soy albergue"| m6
    m3 -->|"Postula"| m4
    m4 -->|"Entrega confirmada"| m5
    m6 -->|"Publica mascotas"| m3
    m6 -->|"Aprueba solicitudes"| m4
    m5 -->|"Problema de salud"| m7
    m5 -->|"Contrata el Plan"| m8
    m7 -->|"Paga la consulta"| m8
    classDef adop fill:#FDE6D2,stroke:#D9702A,color:#1E1E1E
    classDef sis fill:#DCEFE2,stroke:#2F7D4F,color:#1E1E1E
    classDef alb fill:#DBE8F6,stroke:#2F6CA8,color:#1E1E1E
    classDef vet fill:#ECE2F7,stroke:#7A4FB0,color:#1E1E1E
    classDef term fill:#1F3A2E,stroke:#1F3A2E,color:#FFFFFF
    classDef link fill:#FFFFFF,stroke:#555555,color:#222222
    classDef note fill:#FFF7D1,stroke:#C9A400,color:#5A4A00,stroke-dasharray:4 3,font-style:italic
```

## Flujo 1. Descubrimiento, test y match

El adoptante conversa con el chatbot como invitado, la IA evalúa su preparación y el motor de matching arma su ranking.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 230, "curve": "basis"}}}%%
flowchart TD
    a1(["Inicio: llega desde redes, un albergue aliado o un QR"]):::term
    a2("Abre la PWA"):::adop
    a3["Muestra la portada y ofrece instalar la PWA"]:::sis
    a4{"¿Qué quiere hacer?"}:::adop
    a5("Explora el catálogo con filtros: especie, tamaño, edad y distrito"):::adop
    a6{{"Ir a Flujo 5"}}:::link
    a7{{"Ir a Flujo 4"}}:::link
    a8("Acepta términos y privacidad y empieza el test como invitado"):::adop
    a9["Chatbot IA pregunta por vivienda, espacio, tiempo, experiencia, alergias, presupuesto, niños y otras mascotas"]:::sis
    a10{"¿Respuesta ambigua o con riesgo?"}:::sis
    a11["La IA repregunta y profundiza en ese punto"]:::sis
    a12["La IA evalúa la preparación: responsabilidad, economía y edad"]:::sis
    a13{"¿Caso grave?"}:::sis
    a14[/"Bloquea la postulación y explica el motivo con empatía"/]:::sis
    a15["Ofrece guía de tenencia responsable. Si es menor, invita a que un adulto haga el test como titular"]:::sis
    a16(["Fin: puede ver el catálogo, pero no postular"]):::term
    a17{"¿Riesgo moderado?"}:::sis
    a18[/"Advierte los riesgos, baja la compatibilidad y sugiere perfiles más acordes"/]:::sis
    a19["Motor de matching cruza el perfil con las mascotas disponibles y calcula el % de compatibilidad"]:::sis
    a20{"¿Alguna mascota con 70 % o más?"}:::sis
    a21["Muestra el ranking con foto, % y razones del match"]:::sis
    a22[/"Muestra las más cercanas con aviso de compatibilidad baja"/]:::sis
    a23("Revisa las fichas y compara mascotas"):::adop
    a24{"¿Qué hace ahora?"}:::adop
    a25(["Fin: el resultado queda guardado en el dispositivo"]):::term
    a26{"¿Tiene cuenta?"}:::sis
    a27("Se registra con Google o con correo y contraseña"):::adop
    a28["Verifica el correo y vincula el test a la cuenta"]:::sis
    a29("Inicia sesión"):::adop
    a30{"¿Qué había pedido?"}:::adop
    a31{{"Ir a Flujo 2"}}:::link
    a32["Guarda resultados y favoritos y activa la alerta de nuevas mascotas compatibles"]:::sis
    an1["Instalar es opcional: todo funciona desde el navegador del celular o la PC"]:::note
    an2["Los datos personales se tratan según la Ley 29733. El chatbot explica para qué usa cada dato"]:::note
    an3["Conversación de 5 a 10 minutos con barra de progreso. Si sale, el avance se guarda y retoma donde quedó"]:::note
    an4["Grave: sin presupuesto mínimo para alimento y vacunas, antecedentes de abandono o maltrato, o menor de 18 sin adulto responsable"]:::note
    an5["Moderado: vivienda que no permite mascotas, poco tiempo libre o presupuesto ajustado. Puede seguir"]:::note
    an6["Cada tarjeta explica en una línea por qué encajan, por ejemplo «energía baja, ideal para departamento»"]:::note
    an7["El registro es un solo paso y el test no se repite"]:::note
    a1 --> a2
    a2 --> a3
    a3 --> a4
    a4 -->|"Encontrar mi mascota ideal"| a8
    a4 -->|"Solo ver mascotas"| a5
    a4 -->|"Teleconsulta"| a6
    a4 -->|"Soy albergue"| a7
    a5 -->|"Pulsa «Ver mi compatibilidad»"| a8
    a8 --> a9
    a9 --> a10
    a10 -->|"Sí"| a11
    a11 --> a9
    a10 -->|"No"| a12
    a12 --> a13
    a13 -->|"Sí"| a14
    a14 --> a15
    a15 --> a16
    a13 -->|"No"| a17
    a17 -->|"Sí"| a18
    a17 -->|"No"| a19
    a18 --> a19
    a19 --> a20
    a20 -->|"Sí"| a21
    a20 -->|"No"| a22
    a21 --> a23
    a22 --> a23
    a23 --> a24
    a24 -->|"Postular, guardar o activar alerta"| a26
    a24 -->|"Salir"| a25
    a26 -->|"No"| a27
    a26 -->|"Sí"| a29
    a27 --> a28
    a28 --> a30
    a29 --> a30
    a30 -->|"Postular"| a31
    a30 -->|"Guardar o alerta"| a32
    a32 -->|"Entra una mascota compatible (push y correo)"| a23
    a3 -.- an1
    a8 -.- an2
    a9 -.- an3
    a13 -.- an4
    a17 -.- an5
    a21 -.- an6
    a27 -.- an7
    classDef adop fill:#FDE6D2,stroke:#D9702A,color:#1E1E1E
    classDef sis fill:#DCEFE2,stroke:#2F7D4F,color:#1E1E1E
    classDef alb fill:#DBE8F6,stroke:#2F6CA8,color:#1E1E1E
    classDef vet fill:#ECE2F7,stroke:#7A4FB0,color:#1E1E1E
    classDef term fill:#1F3A2E,stroke:#1F3A2E,color:#FFFFFF
    classDef link fill:#FFFFFF,stroke:#555555,color:#222222
    classDef note fill:#FFF7D1,stroke:#C9A400,color:#5A4A00,stroke-dasharray:4 3,font-style:italic
```

## Flujo 2. Postulación, entrevista y entrega

El albergue revisa la solicitud, entrevista por videollamada y decide. La entrega abre el seguimiento de 90 días.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 230, "curve": "basis"}}}%%
flowchart TD
    b1(["Viene del Flujo 1: pulsa «Postular» en una mascota"]):::term
    b2["Valida que la cuenta esté verificada y sin bloqueo"]:::sis
    b3{"¿Puede postular?"}:::sis
    b4[/"Explica el motivo y qué puede hacer"/]:::sis
    b5(["Fin"]):::term
    b6("Completa la solicitud: DNI, distrito y teléfono"):::adop
    b7["Envía la solicitud al albergue con el perfil, el % de match y las alertas de la IA"]:::sis
    b8[/"Confirma «Solicitud en revisión» y muestra el estado"/]:::sis
    b9("Revisa la solicitud en su panel"):::alb
    b10{"¿Preselecciona al adoptante?"}:::alb
    b11[/"Notifica el rechazo con el motivo y sugiere otras mascotas compatibles"/]:::sis
    b12{{"Vuelve al ranking del Flujo 1"}}:::link
    b13("Propone horarios para la entrevista virtual"):::alb
    b14("Elige un horario"):::adop
    b15[/"Recordatorio 24 h y 1 h antes"/]:::sis
    b16{"¿Asiste a la entrevista?"}:::adop
    b17{"¿Ya reprogramó una vez?"}:::sis
    b18[/"Cancela la solicitud y le avisa"/]:::sis
    b19(["Fin"]):::term
    b20("Entrevista por videollamada"):::alb
    b21{"¿Aprueba la adopción?"}:::alb
    b22[/"Notifica la aprobación. La mascota pasa a «Reservada»"/]:::sis
    b23["Pausa las demás solicitudes de esa mascota y ofrece alternativas a esos usuarios"]:::sis
    b24("Acepta en la PWA el compromiso de adopción responsable"):::adop
    b25("Coordina fecha y lugar y entrega la mascota"):::alb
    b26("Confirma la entrega en el panel"):::alb
    b27["La mascota pasa a «Adoptada», sale del catálogo y se cierran las demás solicitudes"]:::sis
    b28{{"Ir a Flujo 3: empieza el día 0"}}:::link
    bn1["Formulario prellenado con lo que dijo en el test: solo pide lo que falta"]:::note
    bn2["Estados visibles en todo momento: En revisión, Entrevista, Aprobada, Rechazada y Entregada"]:::note
    bn3["Solicitudes ordenadas por % de match, con las alertas de la IA arriba"]:::note
    bn4["El rechazo nunca queda en silencio: siempre trae motivo y alternativas"]:::note
    b1 --> b2
    b2 --> b3
    b3 -->|"No"| b4
    b4 --> b5
    b3 -->|"Sí"| b6
    b6 --> b7
    b7 --> b8
    b8 --> b9
    b9 --> b10
    b10 -->|"No"| b11
    b11 --> b12
    b10 -->|"Sí"| b13
    b13 --> b14
    b14 --> b15
    b15 --> b16
    b16 -->|"No"| b17
    b17 -->|"No: reprograma"| b13
    b17 -->|"Sí"| b18
    b18 --> b19
    b16 -->|"Sí"| b20
    b20 --> b21
    b21 -->|"No"| b11
    b21 -->|"Sí"| b22
    b22 --> b23
    b23 --> b24
    b24 --> b25
    b25 --> b26
    b26 --> b27
    b27 --> b28
    b6 -.- bn1
    b8 -.- bn2
    b9 -.- bn3
    b11 -.- bn4
    classDef adop fill:#FDE6D2,stroke:#D9702A,color:#1E1E1E
    classDef sis fill:#DCEFE2,stroke:#2F7D4F,color:#1E1E1E
    classDef alb fill:#DBE8F6,stroke:#2F6CA8,color:#1E1E1E
    classDef vet fill:#ECE2F7,stroke:#7A4FB0,color:#1E1E1E
    classDef term fill:#1F3A2E,stroke:#1F3A2E,color:#FFFFFF
    classDef link fill:#FFFFFF,stroke:#555555,color:#222222
    classDef note fill:#FFF7D1,stroke:#C9A400,color:#5A4A00,stroke-dasharray:4 3,font-style:italic
```

## Flujo 3. Seguimiento de 90 días y devolución asistida

Check-ins del chatbot en días clave. Si algo falla, primero se busca solución y, si no hay, la devolución es asistida.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 230, "curve": "basis"}}}%%
flowchart TD
    c1(["Día 0: adopción confirmada"]):::term
    c2["Activa el seguimiento gratuito: guía de cuidados según especie y recordatorios de vacunas, desparasitación y alimentación"]:::sis
    c3["Check-in del chatbot (días 1, 7, 30, 60 y 90)"]:::sis
    c4{"¿Responde el check-in?"}:::adop
    c5[/"Recordatorio por push y correo"/]:::sis
    c6{"¿Dos recordatorios sin respuesta?"}:::sis
    c7["Avisa al albergue para que contacte al adoptante"]:::sis
    c8{"¿Reporta un problema?"}:::adop
    c9{"¿Fue el check-in del día 90?"}:::sis
    c10["La IA clasifica el problema"]:::sis
    c11{"¿Qué tipo de problema?"}:::sis
    c12["Deriva a teleconsulta (Flujo 5)"]:::sis
    c13["Envía una guía específica y consejos de adaptación"]:::sis
    c14{"¿Se resolvió?"}:::adop
    c15{"¿Quiere seguir intentándolo?"}:::adop
    c16["Escala el caso: teleconsulta y contacto directo del albergue"]:::sis
    c17["Inicia la devolución asistida y avisa al albergue"]:::sis
    c18("Contacta al adoptante y coordina fecha y lugar"):::alb
    c19("Recibe a la mascota y lo confirma en el panel"):::alb
    c20["Actualiza la ficha con lo aprendido, vuelve a «Disponible» y registra la devolución"]:::sis
    c21(["Fin: adopción cerrada por devolución"]):::term
    c22[/"Días 75 y 85: ofrece el Plan MatchPatitas"/]:::sis
    c23{"¿Contrata el Plan?"}:::adop
    c24{{"Ir a Flujo 6"}}:::link
    c25["Cierra el seguimiento gratuito y envía la encuesta de satisfacción y lealtad"]:::sis
    c26{"¿Tiene el Plan activo?"}:::sis
    c27["Sigue el acompañamiento con IA, seguro básico y beneficios del Plan"]:::sis
    c28(["Fin del seguimiento gratuito"]):::term
    cn1["Preguntas cortas con respuestas rápidas: cada check-in toma menos de 2 minutos"]:::note
    cn2["Sin culpas ni penalidades: lo importante es que la mascota vuelva segura y no termine en la calle"]:::note
    cn3["Lo aprendido en la convivencia mejora el matching y entra en los reportes del albergue"]:::note
    cn4["El Plan también se puede contratar en cualquier momento desde el perfil"]:::note
    cn5["La encuesta mide las variables de la monografía: satisfacción y lealtad del usuario"]:::note
    c1 --> c2
    c2 --> c3
    c2 -->|"En paralelo"| c22
    c3 --> c4
    c4 -->|"No"| c5
    c5 --> c6
    c6 -->|"No: espera respuesta"| c3
    c6 -->|"Sí"| c7
    c7 --> c9
    c4 -->|"Sí"| c8
    c8 -->|"No"| c9
    c9 -->|"No: siguiente check-in"| c3
    c9 -->|"Sí"| c25
    c8 -->|"Sí"| c10
    c10 --> c11
    c11 -->|"Salud"| c12
    c11 -->|"Conducta o adaptación"| c13
    c11 -->|"Ya no puede tenerla"| c17
    c12 --> c14
    c13 --> c14
    c14 -->|"Sí"| c9
    c14 -->|"No"| c15
    c15 -->|"Sí"| c16
    c16 --> c14
    c15 -->|"No"| c17
    c17 --> c18
    c18 --> c19
    c19 --> c20
    c20 --> c21
    c22 --> c23
    c23 -->|"Sí"| c24
    c23 -->|"No: llega el día 90"| c25
    c25 --> c26
    c26 -->|"Sí"| c27
    c26 -->|"No"| c28
    c27 --> c28
    c3 -.- cn1
    c17 -.- cn2
    c20 -.- cn3
    c22 -.- cn4
    c25 -.- cn5
    classDef adop fill:#FDE6D2,stroke:#D9702A,color:#1E1E1E
    classDef sis fill:#DCEFE2,stroke:#2F7D4F,color:#1E1E1E
    classDef alb fill:#DBE8F6,stroke:#2F6CA8,color:#1E1E1E
    classDef vet fill:#ECE2F7,stroke:#7A4FB0,color:#1E1E1E
    classDef term fill:#1F3A2E,stroke:#1F3A2E,color:#FFFFFF
    classDef link fill:#FFFFFF,stroke:#555555,color:#222222
    classDef note fill:#FFF7D1,stroke:#C9A400,color:#5A4A00,stroke-dasharray:4 3,font-style:italic
```

## Flujo 4. Albergue o rescatista

Verificación con documentos y videollamada. Después, el albergue publica mascotas, gestiona solicitudes y recibe reportes.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 230, "curve": "basis"}}}%%
flowchart TD
    d1(["Inicio: elige «Soy albergue o rescatista»"]):::term
    d2("Crea la cuenta de la organización con Google o correo"):::alb
    d3("Sube RUC o constancia, redes sociales, fotos del local y datos del responsable"):::alb
    d4[/"Estado «En verificación»"/]:::sis
    d5["El equipo revisa los documentos"]:::sis
    d6{"¿Documentos completos y válidos?"}:::sis
    d7[/"Pide corregir lo que falta"/]:::sis
    d8["Agenda una videollamada de verificación"]:::sis
    d9{"¿Aprueba al albergue?"}:::sis
    d10[/"Rechazo con el motivo"/]:::sis
    d11(["Fin"]):::term
    d12["Cuenta verificada con insignia y acceso al panel"]:::sis
    d13{"¿Qué hace en el panel?"}:::alb
    d14("Llena la ficha: especie, edad, tamaño, energía, historial, salud, necesidades especiales y fotos"):::alb
    d15{"¿Ficha completa para el matching?"}:::sis
    d16[/"Marca los campos que faltan"/]:::sis
    d17["Publica la mascota, la suma al matching y avisa a los adoptantes compatibles"]:::sis
    d18("Revisa, entrevista y aprueba o rechaza"):::alb
    d19{{"Detalle en Flujo 2"}}:::link
    d20("Marca la mascota como reservada, adoptada o retirada"):::alb
    d21["Reporte mensual: adopciones, días en el albergue, devoluciones y seguimientos"]:::sis
    d22("Atiende avisos de check-ins sin respuesta y devoluciones"):::alb
    d23{{"Detalle en Flujo 3"}}:::link
    dn1["Formulario guiado con ejemplos. Se guarda como borrador para terminarlo después"]:::note
    dn2["El reporte se puede descargar en PDF o Excel"]:::note
    dn3["La insignia de verificado le da confianza al adoptante"]:::note
    dn4["Después de cada acción vuelve al panel"]:::note
    d1 --> d2
    d2 --> d3
    d3 --> d4
    d4 --> d5
    d5 --> d6
    d6 -->|"No"| d7
    d7 --> d3
    d6 -->|"Sí"| d8
    d8 --> d9
    d9 -->|"No"| d10
    d10 --> d11
    d9 -->|"Sí"| d12
    d12 --> d13
    d13 -->|"Publicar mascota"| d14
    d14 --> d15
    d15 -->|"No"| d16
    d16 --> d14
    d15 -->|"Sí"| d17
    d13 -->|"Gestionar solicitudes"| d18
    d18 --> d19
    d13 -->|"Actualizar estado"| d20
    d13 -->|"Ver reportes"| d21
    d13 -->|"Alertas de seguimiento"| d22
    d22 --> d23
    d14 -.- dn1
    d21 -.- dn2
    d12 -.- dn3
    d13 -.- dn4
    classDef adop fill:#FDE6D2,stroke:#D9702A,color:#1E1E1E
    classDef sis fill:#DCEFE2,stroke:#2F7D4F,color:#1E1E1E
    classDef alb fill:#DBE8F6,stroke:#2F6CA8,color:#1E1E1E
    classDef vet fill:#ECE2F7,stroke:#7A4FB0,color:#1E1E1E
    classDef term fill:#1F3A2E,stroke:#1F3A2E,color:#FFFFFF
    classDef link fill:#FFFFFF,stroke:#555555,color:#222222
    classDef note fill:#FFF7D1,stroke:#C9A400,color:#5A4A00,stroke-dasharray:4 3,font-style:italic
```

## Flujo 5. Telemedicina veterinaria 24/7

Abierta a cualquier usuario, adopte o no. Se paga por uso y el precio depende del horario y de si es suscriptor.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 230, "curve": "basis"}}}%%
flowchart TD
    e1(["Inicio: entra a «Teleconsulta» desde el menú, un check-in o la portada"]):::term
    e2{"¿Tiene cuenta?"}:::sis
    e3("Se registra con Google o correo"):::adop
    e4("Describe el caso: especie, síntomas y fotos"):::adop
    e5{"¿Señales de emergencia grave?"}:::sis
    e6[/"Recomienda ir ya a una clínica y muestra las aliadas cercanas"/]:::sis
    e7{"¿Quiere teleconsulta mientras tanto?"}:::adop
    e8(["Fin: atención presencial"]):::term
    e9{"¿Inmediata o agendada?"}:::adop
    e10("Elige veterinario, fecha y hora"):::adop
    e11["Calcula el precio según horario y si es suscriptor"]:::sis
    e12["Cobra la consulta (detalle en Flujo 6)"]:::sis
    e13{"¿Es inmediata?"}:::sis
    e14["Sala de espera: busca un veterinario disponible"]:::sis
    e15{"¿Se conecta un veterinario en 10 minutos?"}:::sis
    e16{"¿Acepta el turno más cercano?"}:::adop
    e17["Devuelve el pago"]:::sis
    e18(["Fin: reembolso"]):::term
    e19[/"Confirma la cita y envía recordatorio 1 h antes"/]:::sis
    e20("Videollamada dentro de la PWA (30 a 40 min)"):::vet
    e21("Registra el resumen y las recomendaciones"):::vet
    e22["Guarda el resumen en el historial de la mascota y, si está en seguimiento, lo suma al Flujo 3"]:::sis
    e23("Califica la atención"):::adop
    e24(["Fin"]):::term
    en1["Por ejemplo: dificultad para respirar, convulsiones, sangrado abundante o posible envenenamiento"]:::note
    en2["Horario regular: S/ 35 (suscriptor S/ 25). Noche, domingo o feriado: S/ 55 (suscriptor S/ 40)"]:::note
    en3["El precio se muestra antes de pagar, sin sorpresas"]:::note
    e1 --> e2
    e2 -->|"No"| e3
    e2 -->|"Sí"| e4
    e3 --> e4
    e4 --> e5
    e5 -->|"Sí"| e6
    e6 --> e7
    e7 -->|"No"| e8
    e7 -->|"Sí"| e9
    e5 -->|"No"| e9
    e9 -->|"Inmediata"| e11
    e9 -->|"Agendada"| e10
    e10 --> e11
    e11 --> e12
    e12 --> e13
    e13 -->|"Sí"| e14
    e13 -->|"No"| e19
    e14 --> e15
    e15 -->|"Sí"| e20
    e15 -->|"No"| e16
    e16 -->|"Sí"| e19
    e16 -->|"No"| e17
    e17 --> e18
    e19 --> e20
    e20 --> e21
    e21 --> e22
    e22 --> e23
    e23 --> e24
    e5 -.- en1
    e11 -.- en2
    e12 -.- en3
    classDef adop fill:#FDE6D2,stroke:#D9702A,color:#1E1E1E
    classDef sis fill:#DCEFE2,stroke:#2F7D4F,color:#1E1E1E
    classDef alb fill:#DBE8F6,stroke:#2F6CA8,color:#1E1E1E
    classDef vet fill:#ECE2F7,stroke:#7A4FB0,color:#1E1E1E
    classDef term fill:#1F3A2E,stroke:#1F3A2E,color:#FFFFFF
    classDef link fill:#FFFFFF,stroke:#555555,color:#222222
    classDef note fill:#FFF7D1,stroke:#C9A400,color:#5A4A00,stroke-dasharray:4 3,font-style:italic
```

## Flujo 6. Pagos y Plan MatchPatitas

Tarjeta con renovación automática o Yape y Plin con recordatorio. Sirve para el Plan y para las teleconsultas.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 230, "curve": "basis"}}}%%
flowchart TD
    g1(["Inicio: llega desde el Flujo 3, el Flujo 5 o su perfil"]):::term
    g2("Elige qué pagar: Plan mensual (S/ 24), Plan 6 meses (S/ 49) o teleconsulta"):::adop
    g3{"¿Con qué paga?"}:::adop
    g4["Cobra con la pasarela de pago"]:::sis
    g5("Paga con Yape o Plin (QR o número) y confirma"):::adop
    g6["Valida la operación"]:::sis
    g7{"¿Pago aprobado?"}:::sis
    g8[/"Explica el error y ofrece reintentar u otro método"/]:::sis
    g9["Emite la boleta electrónica y la envía por correo"]:::sis
    g10{"¿Qué se pagó?"}:::sis
    g11{{"Vuelve al Flujo 5"}}:::link
    g12["Activa el Plan: seguimiento con IA, seguro básico y precio de suscriptor en teleconsultas"]:::sis
    g13["Coordina el envío único del kit de bienvenida (collar, cama y descuento en vacunas)"]:::sis
    g14{"¿Cómo se renueva?"}:::sis
    g15["Cobro automático cada mes"]:::sis
    g16{"¿Cobro aprobado?"}:::sis
    g17[/"Avisa y reintenta en 3 días"/]:::sis
    g18{"¿Se pagó al reintentar?"}:::adop
    g19[/"Recordatorio 3 días antes de vencer"/]:::sis
    g20{"¿Renueva?"}:::adop
    g21["El Plan vence: se desactivan los beneficios y el historial se conserva"]:::sis
    g22(["Fin del Plan"]):::term
    gn1["MatchPatitas no guarda los datos de la tarjeta: los protege la pasarela"]:::note
    gn2["Puede cancelar la renovación cuando quiera desde su perfil, sin llamadas ni trámites"]:::note
    g1 --> g2
    g2 --> g3
    g3 -->|"Tarjeta"| g4
    g3 -->|"Yape o Plin"| g5
    g5 --> g6
    g4 --> g7
    g6 --> g7
    g7 -->|"No"| g8
    g8 --> g3
    g7 -->|"Sí"| g9
    g9 --> g10
    g10 -->|"Teleconsulta"| g11
    g10 -->|"Plan"| g12
    g12 --> g13
    g13 --> g14
    g14 -->|"Tarjeta mensual"| g15
    g14 -->|"Yape, Plin o pago de 6 meses"| g19
    g15 --> g16
    g16 -->|"Sí: siguiente mes"| g15
    g16 -->|"No"| g17
    g17 --> g18
    g18 -->|"Sí"| g15
    g18 -->|"No"| g21
    g19 --> g20
    g20 -->|"Sí"| g3
    g20 -->|"No"| g21
    g21 --> g22
    g4 -.- gn1
    g14 -.- gn2
    classDef adop fill:#FDE6D2,stroke:#D9702A,color:#1E1E1E
    classDef sis fill:#DCEFE2,stroke:#2F7D4F,color:#1E1E1E
    classDef alb fill:#DBE8F6,stroke:#2F6CA8,color:#1E1E1E
    classDef vet fill:#ECE2F7,stroke:#7A4FB0,color:#1E1E1E
    classDef term fill:#1F3A2E,stroke:#1F3A2E,color:#FFFFFF
    classDef link fill:#FFFFFF,stroke:#555555,color:#222222
    classDef note fill:#FFF7D1,stroke:#C9A400,color:#5A4A00,stroke-dasharray:4 3,font-style:italic
```
