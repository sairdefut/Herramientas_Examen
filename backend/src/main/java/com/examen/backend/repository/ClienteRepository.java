package com.examen.backend.repository;

import com.examen.backend.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
    boolean existsByCedula(String cedula);

    boolean existsByCorreo(String correo);
}
